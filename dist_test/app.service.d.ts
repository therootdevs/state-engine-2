export declare class AppService {
    health(): {
        status: string;
        message: string;
        timestamp: string;
    };
    welcome(): {
        message: string;
        version: string;
    };
}
