export declare function sendNewOrderToCompany(order: {
    orderId: string;
    customer: {
        name: string;
        email: string;
        phone: string;
        address: string;
        country: string;
        state?: string;
    };
    items: Array<{
        productName: string;
        color: string;
        size: string;
        quantity: number;
        placement: string;
        frontInscription?: string;
        backInscription?: string;
        lineTotal: number;
    }>;
    total: number;
}): Promise<void>;
export declare function sendOrderConfirmationToCustomer(order: {
    orderId: string;
    customer: {
        name: string;
        email: string;
    };
    total: number;
}): Promise<void>;
export declare function sendStatusUpdateToCustomer(order: {
    orderId: string;
    customer: {
        name: string;
        email: string;
    };
    status: string;
}): Promise<void>;
//# sourceMappingURL=mail.sevice.d.ts.map