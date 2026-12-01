import mongoose from "mongoose";




const AdminAuthSchema = new mongoose.Schema({

   
    FullName: {
      type: String,
      required: true,
    },

  


  email: {
    type: String,
    required: [true,"Email is required"],
    unique: true,
    lowercase: true,
    trim: true,
  },

  password: {
    type: String,
    required: [true, "Password is required"],
  },


   role: {
      type: String,
      enum: ["superadmin", "subadmin"],
      default: "subadmin",
    },

    permissions: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },

},
{
  timestamps: true,
}
);



const AdminSchema = mongoose.model(
  "AdminSchema", AdminAuthSchema
);

export default AdminSchema;