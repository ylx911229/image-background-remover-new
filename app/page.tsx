'use client'

import { useState, useRef } from 'react'

type ProcessState = 'idle' | 'uploaded' | 'processing' | 'completed' | 'error'

export default function Home() {
  const [state, setState] = useState<ProcessState>('idle')
  const [originalImage, setOriginalImage] = useState<string | null>(null)
  const [processedImage, setProcessedImage] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFile(file)
    }
  }

  const handleFile = (file: File) => {
    // 检查文件类型
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMessage('仅支持 JPG、PNG、WEBP 格式')
      setState('error')
      return
    }

    // 检查文件大小（10MB）
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('图片不能超过 10MB')
      setState('error')
      return
    }

    // 读取文件并预览
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      setOriginalImage(result)
      setState('uploaded')
      setErrorMessage('')
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveBackground = async () => {
    if (!originalImage) return

    setState('processing')
    setErrorMessage('')

    try {
      const response = await fetch('/api/remove-bg', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: originalImage }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '处理失败')
      }

      if (data.success) {
        setProcessedImage(data.image)
        setState('completed')
      } else {
        throw new Error(data.error || '处理失败')
      }
    } catch (error: any) {
      console.error('Error:', error)
      setErrorMessage(error.message || '处理失败，请稍后重试')
      setState('error')
    }
  }

  const handleDownload = () => {
    if (!processedImage) return

    const link = document.createElement('a')
    link.href = processedImage
    link.download = 'image-no-bg.png'
    link.click()
  }

  const handleReset = () => {
    setState('idle')
    setOriginalImage(null)
    setProcessedImage(null)
    setErrorMessage('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            🔥 Image Background Remover
          </h1>
          <p className="text-gray-600 mt-1">一键去除图片背景</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* 错误提示 */}
        {state === 'error' && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{errorMessage}</p>
          </div>
        )}

        {/* 状态1：初始上传 */}
        {state === 'idle' && (
          <div className="space-y-8">
            <div
              className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                isDragging
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 bg-white hover:border-gray-400'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="space-y-4">
                <div className="text-6xl">📸</div>
                <div>
                  <p className="text-xl font-medium text-gray-700 mb-2">
                    拖拽图片到这里，或点击上传
                  </p>
                  <p className="text-sm text-gray-500">
                    支持 JPG、PNG、WEBP 格式，最大 10MB
                  </p>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  选择图片
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileInput}
                  className="hidden"
                />
              </div>
            </div>

            {/* 使用说明 */}
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">使用说明</h2>
              <ol className="space-y-2 text-gray-600">
                <li>1. 上传需要去除背景的图片</li>
                <li>2. 点击"去除背景"按钮</li>
                <li>3. 等待 2-5 秒处理完成</li>
                <li>4. 下载透明背景的 PNG 图片</li>
              </ol>
            </div>
          </div>
        )}

        {/* 状态2：已上传 */}
        {state === 'uploaded' && originalImage && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">原图预览</h2>
              <img
                src={originalImage}
                alt="Original"
                className="max-w-full h-auto rounded-lg mx-auto"
                style={{ maxHeight: '500px' }}
              />
            </div>
            <div className="flex gap-4 justify-center">
              <button
                onClick={handleRemoveBackground}
                className="px-8 py-4 bg-blue-500 text-white text-lg font-medium rounded-lg hover:bg-blue-600 transition-colors"
              >
                🔥 去除背景
              </button>
              <button
                onClick={handleReset}
                className="px-8 py-4 bg-gray-200 text-gray-700 text-lg font-medium rounded-lg hover:bg-gray-300 transition-colors"
              >
                重新上传
              </button>
            </div>
          </div>
        )}

        {/* 状态3：处理中 */}
        {state === 'processing' && (
          <div className="bg-white rounded-lg p-12 shadow-sm text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500"></div>
            <p className="mt-4 text-lg text-gray-700">
              正在处理中，请稍候...
            </p>
            <p className="text-sm text-gray-500 mt-2">
              通常需要 2-5 秒
            </p>
          </div>
        )}

        {/* 状态4：完成 */}
        {state === 'completed' && originalImage && processedImage && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h2 className="text-lg font-semibold mb-4">对比结果</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-2">
                    原图
                  </p>
                  <img
                    src={originalImage}
                    alt="Original"
                    className="w-full h-auto rounded-lg"
                  />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-2">
                    去除背景后
                  </p>
                  <div className="relative">
                    {/* 棋盘格背景显示透明区域 */}
                    <div
                      className="absolute inset-0 rounded-lg"
                      style={{
                        backgroundImage:
                          'linear-gradient(45deg, #e0e0e0 25%, transparent 25%), linear-gradient(-45deg, #e0e0e0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e0e0e0 75%), linear-gradient(-45deg, transparent 75%, #e0e0e0 75%)',
                        backgroundSize: '20px 20px',
                        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                      }}
                    ></div>
                    <img
                      src={processedImage}
                      alt="Processed"
                      className="relative w-full h-auto rounded-lg"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-4 justify-center">
              <button
                onClick={handleDownload}
                className="px-8 py-4 bg-green-500 text-white text-lg font-medium rounded-lg hover:bg-green-600 transition-colors"
              >
                ⬇️ 下载图片
              </button>
              <button
                onClick={handleReset}
                className="px-8 py-4 bg-gray-200 text-gray-700 text-lg font-medium rounded-lg hover:bg-gray-300 transition-colors"
              >
                重新上传
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 py-8 text-center text-gray-600">
          <p>技术支持：姚路行 AI 编程公众号</p>
          <p className="text-sm mt-2">
            反馈建议请联系公众号或发送邮件
          </p>
        </div>
      </footer>
    </div>
  )
}
