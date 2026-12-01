import type { Request, Response } from "express";
import AdminSchema from "../models/adminModel.js";
import bcrypt from "bcryptjs";

//  permissions  Allowed
const ALLOWED_PERMISSIONS = [
  "manage_products",
  "manage_orders",
  "manage_inventory",
  "view_customers",
  "view_payments",
  "manage_payments",
];



// Admin login
export const loginAdmin = async (req: Request, res: Response ) =>{
    try {
        const { email, password } = req.body;

        const normalizedEmail = email.toLowerCase().trim();

        // find admin
const admin = await AdminSchema.findOne({ email: normalizedEmail });

 if (!admin) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }


    // check password
    const isPasswordCorrect = await bcrypt.compare(password, admin.password);

    if (!isPasswordCorrect) {
      res.status(400).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }


    const token = generateToken(
      { id: admin._id.toString(), role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      admin: {
        id: admin._id,
        email: admin.email,
      },
    });


        
    } catch (error) {

    console.error(error, "error");

    res.status(400).json({
      success: false,
      message: "error signing in",
    });
        
    }
};


// Create subAdmin
export const CreateSubAdmin = async (req: Request, res: Response ) =>{
  try {

    const { email, password,role,FullName , permissions = []} = req.body;

    // Validate required fields
    if (!FullName || !email || !password) {
      return res.status(400).json({
        message: "FullName, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

     const normalizedEmail = email.toLowerCase().trim();

      // check existing user
    const existingAdmin = await AdminSchema.findOne({ email });

    if (existingAdmin) {
      res.status(409).json({
        success: false,
        message: "existingAdmin with this email already exist",
      });
      return;
    }


        // Validate permissions
    if (!Array.isArray(permissions)) {
      return res.status(400).json({
        message: "Permissions must be an array",
      });
    }

    const invalidPermissions = permissions.filter(
      (permission) => !ALLOWED_PERMISSIONS.includes(permission)
    );

    if (invalidPermissions.length > 0) {
      return res.status(400).json({
        message: "Invalid permissions provided",
        invalidPermissions,
      });
    }


    // hash password
    const hashPassword = await bcrypt.hash(password, 12);

     // create  sub admin
    const subAdmin = await AdminSchema.create({
      FullName: FullName.trim(),
      email: normalizedEmail,
      password: hashPassword,
      role,
      isActive: true,
      permissions
      
    });


      res.status(201).json({
      message: "Sub Admin created successfully",
      admin: {
        id: subAdmin._id,
        FullName: subAdmin.FullName,
        email: subAdmin.email,
        role: subAdmin.role,
        permissions: subAdmin.permissions,
        isActive: subAdmin.isActive,
      },
    });

    
  } catch (error) {
    console.error(error, "error creating account");

     res.status(500).json({
      message: "Failed to update permissions",
      error: "Something went wrong during signup",
    });
    
  }
};


// Get all sub admin
  export const getAllAdmins = async (req: Request, res: Response ) => {
  try {
    const admins = await AdminSchema.find()
        .select("-password")
      .populate( "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: admins.length,
      admins,
    });
  } catch (error) {

     console.error(error, "error fetching all sub admin");


    return res.status(500).json({
      message: "Failed to fetch all sub admins",
      error: "admin not found ",
    });
  }
};


// 4. UPDATE SUB ADMIN PERMISSIONS

export const updateSubAdminPermissions = async (req: Request, res: Response ) => {
  try {
    const { permissions } = req.body;
    const { id } = req.params;

    if (!Array.isArray(permissions)) {
      return res.status(400).json({
        message: "Permissions must be an array",
      });
    }

    // Check for invalid permissions
    const invalidPermissions = permissions.filter(
      (permission) => !ALLOWED_PERMISSIONS.includes(permission)
    );

    if (invalidPermissions.length > 0) {
      return res.status(400).json({
        message: "Invalid permissions provided",
        invalidPermissions,
      });
    }

    // Only find Sub Admins
    const subAdmin = await AdminSchema.findOne({
      _id: id,
      role: "subadmin",
    });

    if (!subAdmin) {
      return res.status(404).json({
        message: "Sub Admin not found",
      });
    }

    // Update permissions
    subAdmin.permissions = [...new Set(permissions)];

    await subAdmin.save();

    return res.status(200).json({
      message: "Permissions updated successfully",
      admin: {
        id: subAdmin._id,
        FullName: subAdmin.FullName,
        role: subAdmin.role,
        permissions: subAdmin.permissions,
      },
    });
  } catch (error) {


    console.error(error, "error updateing permissions sub admin");


    return res.status(500).json({
      message: "Failed  updateing permissions",
      error: "Failed to update permissions",
    });
  }
};

// 5. ACTIVATE / DEACTIVATE SUB ADMIN

export const SubAdminStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        message: "isActive must be true or false",
      });
    }

    const subAdmin = await AdminSchema.findOne({
      _id: id,
      role: "subadmin",
    });

    if (!subAdmin) {
      return res.status(404).json({
        message: "Sub Admin not found",
      });
    }

    subAdmin.isActive = isActive;

    await subAdmin.save();

    return res.status(200).json({
      message: isActive
        ? "Sub Admin activated successfully"
        : "Sub Admin deactivated successfully",
      admin: {
        id: subAdmin._id,
        FullName: subAdmin.FullName,
        email: subAdmin.email,
        isActive: subAdmin.isActive,
      },
    });
  } catch (error) {

    console.error(error, "Failed to updateing  Sub Admin status");


    return res.status(500).json({
      message: "Failed updateing  sub admin status",
      error: "Failed to update sub admin status",
    });
  }
};





// DELETE SUB ADMIN

export const deleteSubAdmin = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Only delete accounts with the Sub Admin role
    const subAdmin = await AdminSchema.findOneAndDelete({
      _id: id,
      role: "subadmin",
    });

    if (!subAdmin) {
      return res.status(404).json({
        message: "Sub Admin not found",
      });
    }

    return res.status(200).json({
      message: "Sub Admin deleted successfully",
    });
  } catch (error) {

    console.error(error, "Failed to deleteing Sub Admin");



    return res.status(500).json({
      message: "Failed to delete Sub Admin",
      error: "Failed to delete Sub Admin" ,
    });
  }
};
