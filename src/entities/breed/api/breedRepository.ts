import { httpClient } from '@/shared/api'
import type { Breed, PaginatedBreeds } from '../model/types'
import type { BreedDetailsResponseDto, BreedsListResponseDto } from './dto'
import { mapBreedDtoToModel, mapPaginationDtoToMeta } from './mappers'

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
        const response = await httpClient.get<BreedsListResponseDto>('/breeds', {
            params: {
                'page[number]': 1,
                'page[size]': 1000,
            },
        })

        return response.data.data.map(mapBreedDtoToModel)
    },

    async getBreedById(id: string): Promise<Breed> {
        const response = await httpClient.get<BreedDetailsResponseDto>(`/breeds/${id}`)
        return mapBreedDtoToModel(response.data.data)
    },
}
