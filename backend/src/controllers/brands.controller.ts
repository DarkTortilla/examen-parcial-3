import type { Request, Response } from "express";
import { Brand } from "../models/index.ts";

export class BrandController {
  public async createBrand(req: Request, res: Response) {
    try {
      const { name, description } = req.body;
      const brand = await Brand.create({ name, description });

      res.status(201).json({
        id: brand.id,
        name: brand.name,
        description: brand.description
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "internal server error" });
    }
  }

  public async getBrands(req: Request, res: Response) {
    try {
      const page = Number(req.query.page ?? 1);
      const limit = Number(req.query.limit ?? 10);
      const offset = (page - 1) * limit;

      if (!Number.isSafeInteger(offset)) {
        const total = await Brand.count();
        return res.status(200).json({
          brands: [],
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        });
      }

      const { rows, count } = await Brand.findAndCountAll({
        attributes: ["id", "name", "description"],
        order: [["id", "ASC"]],
        limit,
        offset
      });

      res.status(200).json({
        brands: rows,
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit)
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "internal server error" });
    }
  }
}