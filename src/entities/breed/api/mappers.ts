import type { Breed, PaginationMeta } from '../model/types'
import type { BreedDto, PaginationDto } from './dto'

export function mapBreedDtoToModel(dto: BreedDto): Breed {
    const { attributes, relationships } = dto

    return {
        id: dto.id,
        name: attributes.name,
        imageUrl: `https://dogapi.dog/api/v2/breeds/${dto.id}/image?size=medium`,
        description: attributes.description,
        lifeSpan: {
            min: attributes.life.min,
            max: attributes.life.max,
        },
        maleWeight: {
            min: attributes.male_weight.min,
            max: attributes.male_weight.max,
        },
        femaleWeight: {
            min: attributes.female_weight.min,
            max: attributes.female_weight.max,
        },
        hypoallergenic: attributes.hypoallergenic,
        groupId: relationships?.group?.data?.id ?? null,
    }
}

export function mapPaginationDtoToMeta(
    dto: PaginationDto | undefined,
    fallbackPage: number,
    fallbackCount: number,
): PaginationMeta {
    if (!dto) {
        return {
            currentPage: fallbackPage,
            totalPages: 1,
            totalRecords: fallbackCount,
            nextPage: null,
        }
    }

    return {
        currentPage: dto.current,
        totalPages: dto.last,
        totalRecords: dto.records,
        nextPage: dto.next ?? null,
    }
}
