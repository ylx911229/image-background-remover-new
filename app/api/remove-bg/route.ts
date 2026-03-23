import { NextRequest, NextResponse } from 'next/server'

// 声明使用 Edge Runtime（Cloudflare Pages 必需）
export const runtime = 'edge'

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json()

    if (!image) {
      return NextResponse.json(
        { success: false, error: '未提供图片' },
        { status: 400 }
      )
    }

    // 获取 API Key
    const apiKey = process.env.REMOVE_BG_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'API Key 未配置' },
        { status: 500 }
      )
    }

    // 将 base64 转换为 Buffer
    const base64Data = image.replace(/^data:image\/\w+;base64,/, '')
    const imageBuffer = Buffer.from(base64Data, 'base64')

    // 调用 remove.bg API
    const formData = new FormData()
    formData.append('image_file_b64', base64Data)
    formData.append('size', 'auto')

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
      },
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error('Remove.bg API Error:', errorData)

      // 友好的错误提示
      let errorMessage = '处理失败，请稍后重试'
      if (response.status === 403) {
        errorMessage = 'API 额度不足或权限错误'
      } else if (response.status === 400) {
        errorMessage = '图片格式不正确或文件损坏'
      }

      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: response.status }
      )
    }

    // 获取处理后的图片
    const resultBuffer = await response.arrayBuffer()
    const resultBase64 = Buffer.from(resultBuffer).toString('base64')

    return NextResponse.json({
      success: true,
      image: `data:image/png;base64,${resultBase64}`,
      error: null,
    })
  } catch (error: any) {
    console.error('Server Error:', error)
    return NextResponse.json(
      { success: false, error: '服务器错误，请稍后重试' },
      { status: 500 }
    )
  }
}
