import { SignIn } from '@clerk/nextjs'

export default function Page() {
  return (
    <>
    <div className='h-screen flex justify-center items-center bg-gradient-to-b from-indigo-500 via-purple-500 to-pink-500'>
      <SignIn
        appearance={{
          variables: {
            colorPrimary: '#FF5722',
            colorText: '#000000',
          },
          elements: {
            form: 'bg-white p-6 rounded-lg shadow-lg',
            formButtonPrimary: 'bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold rounded-lg py-3',
            formFieldInput: 'border border-gray-400 rounded-md p-3 text-sm focus:ring-2 focus:ring-indigo-500',
            formLabel: 'text-sm text-gray-600 mb-2',
            formFieldErrorMessage: 'text-xs text-red-600 mt-1',
          },
        }}
      />
      </div>
    </>
  )
}
