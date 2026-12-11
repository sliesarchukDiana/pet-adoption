export interface GroupBreedRelationDto {
    data: Array<{
        id: string
        type: 'breed'
    }>
}

export interface GroupDto {
    id: string
    type: 'group'
    attributes: {
        name: string
    }
    relationships?: {
        breeds?: GroupBreedRelationDto
    }
}

export interface GroupsListResponseDto {
    data: GroupDto[]
}
