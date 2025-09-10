import { UserButton } from "@clerk/nextjs";
import Image from "next/image";
export default function Navbar() {
  return (
    <div>
        <div className="bg-gradient-to-b from-purple-900 to-blue-900  flex item-center justify-between">
          <div className="md:text-xl text-lg font-bold items-center flex justify-center text-amber-500">
            <Image src="/logomain.png" alt={""} width={70} height={20} />
            <div className="text-amber-400 font-bold font-mono md:text-xl text-lg -m-3 ">
            CollabBoard
          </div>
          </div>
            <div className="pr-4 md:pt-3 pt-2">
            <UserButton
            appearance={{
                elements: {
                  userButtonAvatarBox:{
                    borderRadius: "50%",
                    width: "42px",
                    height: "42px",
                    overflow: "hidden",
                  },
                userButtonPopoverFooter: {display: "none" }
                },
            }}
            />
          </div>
        </div>
    </div>
  )
}
