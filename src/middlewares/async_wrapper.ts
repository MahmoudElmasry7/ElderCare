import type { Request, Response, NextFunction } from "express"

const asyncWrapper = <T extends Request>(
    fn: (req: T, res: Response, next: NextFunction) => Promise<void>
) => {
    return (req: T, res: Response, next: NextFunction) => {
        fn(req, res, next).catch(next);
    };
};

export default asyncWrapper;

