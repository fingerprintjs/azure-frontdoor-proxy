import { removeResourceGroup } from '../resourceGroup.ts'
import { deleteTestInfo, safeReadTestInfo } from '../../shared/testInfo.ts'
import { destroyTestInfo } from '../destroyTestInfo.ts'

async function main() {
  const testInfo = safeReadTestInfo()

  if (!testInfo) {
    console.info('No test info found, skipping infrastructure cleanup')
    return
  }

  for (const info of testInfo.tests) {
    await destroyTestInfo(info)
  }

  await removeResourceGroup(testInfo.resourceGroup)

  deleteTestInfo()
}

main().catch((error: unknown) => {
  console.error(error)

  process.exit(1)
})
