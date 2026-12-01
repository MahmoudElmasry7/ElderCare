class AppError extends Error {
    
    constructor(message: string , public statuscode: number , public statustext: string) {
        super(message);
    }
}


export default AppError