import jwt from 'jsonwebtoken'
import * as httpStatus from '../utils/https_status.js'
import type { NextFunction, Request , Response } from 'express'
import AppError from '../utils/app_error.js'
const verifyToken= (req: Request ,res: Response,next:NextFunction)=>{
    
     const authHeader= req.headers['authorization']
   
    if(!authHeader){
     
     return next(new AppError("token are required" , 401 , httpStatus.ERROR))  

    }
         
    const token = authHeader.split(' ')[1]
    if (!token) {
    throw new Error("Token is required")
}
    const secretKey = process.env.JWT_SECRET_KEY

if (!secretKey) {
    throw new Error("JWT_SECRET_KEY is required")
}

    try{
    
     const decoded= jwt.verify(token , secretKey)
     if (typeof decoded === "string") {
    return next(new AppError("Invalid token", 401, httpStatus.ERROR));
}
 
     req.currentUser = decoded

    next()
       }catch(err){
      const error =new AppError("Invalid token" , 401 , httpStatus.ERROR)
              return next(error)
       }
}

export default verifyToken

