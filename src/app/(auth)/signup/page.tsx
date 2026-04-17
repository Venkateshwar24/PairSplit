import SignupForm from '@/components/auth/SignupForm'

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0d0d0f] p-4">
      <div className="w-full max-w-md">
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-white">PairSplit</h1>
          <p className="label-mono mt-4 block">Create Account</p>
        </div>
        <div className="border-2 border-dashed border-[#4a4a50] bg-[#1a1a1d] p-8">
          <SignupForm />
        </div>
      </div>
    </main>
  )
}
