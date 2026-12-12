import type { Request, Response } from "express";
import { ValidationError } from "sequelize";
import { Brand } from "../models/index.ts";

function brandResponse(brand: { id: number; name: string; description: string }) {
  const { id, name, description } = brand;
  return { id, name, description };
}

export class BrandController {
  public async createBrand(req: Request, res: Response) {
    try {
      const { name, description } = req.body;
      const brand = await Brand.create({ name, description });

      res.status(201).json(brandResponse(brand));
    } catch (error) {
      if (error instanceof ValidationError) {
        return res.status(400).json({ message: error.message });
      }
      console.log(error);
      res.status(500).json({ message: "internal server error" });
    }
  }

  public async getBrands(req: Request, res: Response) {
    try {
      // paginationValidator ya garantizo que son enteros > 0 (o que no vienen).
      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 10);

      const total = await Brand.count();
      const totalPages = Math.ceil(total / limit);

      const offset = (page - 1) * limit;
      const brands = offset >= total
        ? []
        : await Brand.findAll({ order: [["id", "ASC"]], limit, offset });

      res.status(200).json({
        brands: brands.map(brandResponse),
        page,
        limit,
        total,
        totalPages,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "internal server error" });
    }
  }
}