import { Router } from "express"
import { BrandController } from "../controllers/brands.controller.ts"
import { generateSixDigitCode } from "../utils/generateCode.util.ts"
import { paginationValidator } from "../validators/pagination.ts"
import { createBrandValidator } from "../validators/brand.ts"
import { validate } from "../middlewares/validateData.ts"

export class BrandRoutes {
    static get router(): Router {
        const router = Router()
        const brandController = new BrandController(generateSixDigitCode)

        router.get("/", paginationValidator, validate, brandController.getBrands)
        router.post("/", createBrandValidator, validate, brandController.createBrand)

        return router
    }
}
