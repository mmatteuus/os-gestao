export const COMPANY = {
  name: 'MtsFerreira Tecnologia',
  cnpj: '00.000.000/0000-00',
  phone: '(11) 99999-9999',
  email: 'contato@empresa.com',
  address: 'Rua Exemplo, 123 - Centro - SP',
  logoUrl: '/favicon-tech.png',
}

export async function loadImageData(url: string): Promise<string | null> {
  try {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    const p: Promise<string> = new Promise((resolve, reject) => {
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')!
        ctx.drawImage(img, 0, 0)
        resolve(canvas.toDataURL('image/png'))
      }
      img.onerror = () => reject(new Error('image load'))
    }) as any
    img.src = url
    const data = await p
    return data
  } catch { return null }
}

