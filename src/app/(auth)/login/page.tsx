import LoginForm from '@/components/auth/LoginForm'

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0d0d0f] p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-white">PairSplit</h1>
          <p className="label-mono mt-4 block">Sign In</p>
        </div>

        {/* Form Container */}
        <div className="border-2 border-dashed border-[#4a4a50] bg-[#1a1a1d] p-8">
          <LoginForm />
        </div>

        {/* Footer text */}
        <p className="mt-8 text-center text-xs text-[#7a7a80]">
          Track shared expenses together
        </p>
      </div>
    </main>
  )
}
