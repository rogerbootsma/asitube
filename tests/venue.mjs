import assert from 'node:assert/strict'

export const previewOrigin='http://127.0.0.1:'+Number(process.env.ASITUBE_PREVIEW_PORT||4179)

// Keep the original cabin checks in the cabin now that Open Sea opens first.
export async function selectDesert(page) {
  const button=(name)=>page.getByRole('button',{name,exact:true})
  const room=page.locator('.asi-cinema')
  await room.waitFor()
  if(await room.getAttribute('data-venue')!=='desert'){
    assert.equal(await room.getAttribute('data-venue'),'ocean')
    await page.locator('.oceanHost canvas').waitFor({timeout:30000})
    await button('Venue').click()
    await page.getByRole('region',{name:'Venue'}).getByRole('button',{name:'desert',exact:true}).click()
    await button('Venue').click()
  }
  await page.locator('canvas[data-cabin=eldorado]').waitFor({timeout:30000})
  assert.equal(await page.locator('.oceanHost').count(),0)
}
