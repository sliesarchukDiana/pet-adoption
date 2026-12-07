export interface RangeDto {
    min: number
    max: number
}

export interface BreedAttributesDto {
    name: string
    description: string
    life: RangeDto
    male_weight: RangeDto
    female_weight: RangeDto
    hypoallergenic: boolean
}

export interface BreedGroupRelationDto {
    data: {
        id: string
        type: string
    } | null
}

export interface BreedDto {
    id: string
    type: 'breed'
    attributes: BreedAttributesDto
    relationships?: {
        group?: BreedGroupRelationDto
    }
}

export interface PaginationDto {
    current: number
    next?: number | null
    last: number
    records: number
}

export interface BreedsListResponseDto {
    data: BreedDto[]
    meta?: {
        pagination?: PaginationDto
    }
}

export interface BreedDetailsResponseDto {
    data: BreedDto
}