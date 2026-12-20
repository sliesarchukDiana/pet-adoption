import { httpClient } from '@/shared/api'
import type { Breed, PaginatedBreeds } from '../model/types'
import type { BreedDetailsResponseDto, BreedsListResponseDto } from './dto'
import { mapBreedDtoToModel, mapPaginationDtoToMeta } from './mappers'

let allBreedsCache: Breed[] | null = null

export const breedRepository = {
    async getBreeds(page = 1, size = 12): Promise<PaginatedBreeds> {
        const response = await httpClient.get<BreedsListResponseDto>('/breeds', {
            params: {
                'page[number]': page,
                'page[size]': size,
            },
        })

        const items = response.data.data.map(mapBreedDtoToModel)
        const pagination = mapPaginationDtoToMeta(
            response.data.meta?.pagination,
            page,
            items.length,
        )

        return {items, pagination,}
    },

    async getAllBreeds(): Promise<Breed[]> {
        if (allBreedsCache) {
            return allBreedsCache
        }

        const firstResponse = await httpClient.get<BreedsListResponseDto>('/breeds', {
            params: {
                'page[number]': 1,
                'page[size]': 1000,
            },
        })

        const totalPages = firstResponse.data.meta?.pagination?.last ?? 1
        const remainingPages = await Promise.all(
            Array.from({ length: totalPages - 1 }, (_, index) =>
                httpClient.get<BreedsListResponseDto>('/breeds', {
                    params: {
                        'page[number]': index + 2,
                        'page[size]': 1000,
                    },
                }),
            ),
        )

        allBreedsCache = [
            firstResponse,
            ...remainingPages,
        ].flatMap((response) => response.data.data.map(mapBreedDtoToModel))

        return allBreedsCache
    },

    async getBreedById(id: string): Promise<Breed> {
        const cachedBreed = allBreedsCache?.find((breed) => breed.id === id)
        if (cachedBreed) {
            return cachedBreed
        }

        const response = await httpClient.get<BreedDetailsResponseDto>(`/breeds/${id}`)
        return mapBreedDtoToModel(response.data.data)
    },
}
