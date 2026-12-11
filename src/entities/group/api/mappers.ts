import type { BreedGroup } from '../model/types'
import type { GroupDto } from './dto'

export function mapGroupDtoToModel(dto: GroupDto): BreedGroup {
    return {
        id: dto.id,
        name: dto.attributes.name,
        breedIds: dto.relationships?.breeds?.data.map((breed) => breed.id) ?? [],
    }
}
