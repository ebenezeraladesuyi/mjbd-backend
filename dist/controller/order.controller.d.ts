/**
 * Creates a PENDING order (not paid). Then initializes Paystack.
 * Returns the Paystack authorization_url for the client to redirect to.
 * Order-ID is generated but the order is not considered final until webhook verifies payment.
 */
export declare const createOrder: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
export declare const listOrders: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
export declare const getOrder: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
export declare const updateOrderStatus: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
export declare const deleteOrder: import("express").RequestHandler<import("express-serve-static-core").ParamsDictionary, any, any, import("qs").ParsedQs, Record<string, any>>;
export declare function fulfillPaidOrder(orderId: string): Promise<void>;
//# sourceMappingURL=order.controller.d.ts.map