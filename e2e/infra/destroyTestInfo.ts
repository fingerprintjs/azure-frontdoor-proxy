import type { TestInfo } from '../shared/testInfo.ts'
import { getTmpStorageContainerClient } from './tmpStorage.ts'

export async function destroyTestInfo(testInfo: TestInfo): Promise<boolean> {
  try {
    const containerClient = await getTmpStorageContainerClient()
    const blobClient = containerClient.getBlockBlobClient(testInfo.functionBlobName)
    await blobClient.deleteIfExists()

    console.info(`Deleted blob ${testInfo.functionBlobName}`)
    return true
  } catch (error) {
    console.error(`Failed to delete blob ${testInfo.functionBlobName}`, error)
    return false
  }
}
