export interface NumericRange {
    min: number
    max: number
}

export interface Breed {
    id: string
    name: string
    imageUrl: string
    description: string
    lifeSpan: NumericRange
    maleWeight: NumericRange
    femaleWeight: NumericRange
    hypoallergenic: boolean
    groupId: string | null
}

export interface PaginationMeta {
    currentPage: number
    totalPages: number
    totalRecords: number
    nextPage: number | null
}

export interface PaginatedBreeds {
    items: Breed[]
    pagination: PaginationMeta
}
