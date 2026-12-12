import { useEffect, useState } from 'react'
import { Button } from '../../../components/atoms/Button'
import { Spinner } from '../../../components/atoms/Spinner'
import { Pagination } from '../../../components/molecules/Pagination'
import { Carousel } from '../../../components/organisms/Carousel'
import { getBrands } from '../services/brands.service'
import type { BrandsResponse } from '../types'

const pageSize = 5

export function BrandsSection() {
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [response, setResponse] = useState<BrandsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let ignoreResult = false

    async function loadBrands() {
      try {
        const data = await getBrands(page, pageSize)

        if (!ignoreResult) {
          setResponse(data)
        }
      } catch {
        if (!ignoreResult) {
          setHasError(true)
        }
      } finally {
        if (!ignoreResult) {
          setIsLoading(false)
        }
      }
    }

    void loadBrands()
    return () => {
      ignoreResult = true
    }
  }, [page, attempt])

  function changePage(nextPage: number) {
    setIsLoading(true)
    setHasError(false)
    setPage(nextPage)
  }

  function retry() {
    setIsLoading(true)
    setHasError(false)
    setAttempt((current) => current + 1)
  }

  const totalPages = response?.totalPages ?? 0
  const slides = response?.brands.map(({ id, name, description }) => ({ id, title: name, description })) ?? []

  return (
    <section aria-labelledby="brands-title" className="mt-12">
      <h2 id="brands-title" className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">Marcas</h2>

      {isLoading && <Spinner label="Cargando marcas…" />}
      {!isLoading && hasError && (
        <div className="flex flex-wrap items-center gap-4">
          <p role="alert" className="text-red-700">No se pudieron cargar las marcas.</p>
          <Button onClick={retry}>Reintentar</Button>
        </div>
      )}
      {!isLoading && !hasError && response && (
        slides.length > 0
          ? <Carousel key={page} slides={slides} />
          : <p role="status">No hay marcas disponibles.</p>
      )}

      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          isLoading={isLoading}
          onPageChange={changePage}
        />
      )}
    </section>
  )
}