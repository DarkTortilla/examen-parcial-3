import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from "vitest"
import express from "express"
import type { Server } from "node:http"
import type { AddressInfo } from "node:net"

const create = vi.hoisted(() => vi.fn())

vi.mock("../models/index.ts", () => ({ Brand: { create } }))

import { BrandRoutes } from "../routes/brands.routes.ts"

let server: Server
let url: string

beforeAll(async () => {
  const app = express()
  app.use(express.json())
  app.use("/api/v1/brands", BrandRoutes.router)
  await new Promise<void>((resolve) => { server = app.listen(0, resolve) })
  url = `http://localhost:${(server.address() as AddressInfo).port}/api/v1/brands`
})

afterAll(() => { server.close() })

beforeEach(() => {
  create.mockReset()
  create.mockImplementation(async (data) => ({ id: 1, ...data }))
})

const post = (body: unknown) =>
  fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })

describe("POST /api/v1/brands", () => {
  it("crea una marca valida y devuelve 201 con id, name y description", async () => {
    const res = await post({ name: "Nike", description: "Ropa deportiva" })
    expect(res.status).toBe(201)
    expect(await res.json()).toEqual({ id: 1, name: "Nike", description: "Ropa deportiva" })
    expect(create).toHaveBeenCalledWith({ name: "Nike", description: "Ropa deportiva" })
  })

  it("recorta los espacios de los extremos antes de guardar", async () => {
    const res = await post({ name: "  Adidas  ", description: "  Tres franjas  " })
    expect(res.status).toBe(201)
    expect(create).toHaveBeenCalledWith({ name: "Adidas", description: "Tres franjas" })
  })

  it("acepta un nombre de exactamente 255 caracteres", async () => {
    const res = await post({ name: "a".repeat(255), description: "ok" })
    expect(res.status).toBe(201)
  })

  it.each([
    ["falta name", { description: "x" }],
    ["falta description", { name: "x" }],
    ["body vacio", {}],
    ["name solo espacios", { name: "   ", description: "x" }],
    ["description solo espacios", { name: "x", description: "   " }],
    ["name vacio", { name: "", description: "x" }],
    ["name de 256 caracteres", { name: "a".repeat(256), description: "x" }],
    ["name no es texto", { name: 123, description: "x" }],
    ["description no es texto", { name: "x", description: 123 }],
    ["name es arreglo", { name: ["x"], description: "x" }],
    ["description es null", { name: "x", description: null }],
  ])("devuelve 400 cuando %s", async (_caso, body) => {
    const res = await post(body)
    expect(res.status).toBe(400)
    expect(create).not.toHaveBeenCalled()
  })

  it("devuelve 500 si falla la persistencia", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {})
    create.mockRejectedValue(new Error("db down"))
    const res = await post({ name: "x", description: "y" })
    expect(res.status).toBe(500)
    expect(log).toHaveBeenCalledWith(expect.stringContaining("internal server error"))
    log.mockRestore()
  })
})
