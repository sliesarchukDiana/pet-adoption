import { httpClient } from '@/shared/api'
import type { BreedGroup } from '../model/types'
import type { GroupsListResponseDto } from './dto'
import { mapGroupDtoToModel } from './mappers'

export const groupRepository = {
    async getGroups(): Promise<BreedGroup[]> {
        const response = await httpClient.get<GroupsListResponseDto>('/groups')

        return response.data.data.map(mapGroupDtoToModel)
    },
}
