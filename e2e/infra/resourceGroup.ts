import { resourcesClient } from './clients.ts'

export async function createResourceGroup() {
  const name = `fpjs-dev-e2e-${Date.now()}`

  await resourcesClient.resourceGroups.createOrUpdate(name, {
    location: 'westus2',
    tags: {
      'fpjs-dev-e2e': 'true',
    },
  })

  return name
}

function isResourceGroupNotFound(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ResourceGroupNotFound'
}

export async function removeResourceGroupAndWait(name: string) {
  console.info('Removing resource group', name)

  try {
    await resourcesClient.resourceGroups.delete(name)
  } catch (error) {
    if (isResourceGroupNotFound(error)) {
      console.info('Resource group already removed', name)
      return
    }
    throw error
  }
}

export async function removeResourceGroup(name: string) {
  console.info('Beginning resource group removal', name)

  try {
    await resourcesClient.resourceGroups.delete(name).submitted()
  } catch (error) {
    if (isResourceGroupNotFound(error)) {
      console.info('Resource group already removed', name)
      return
    }
    throw error
  }
}
