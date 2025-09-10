// "use client"
// import React, { useMemo } from "react";
// import { Avatar } from "./avatar";
// import { RoomProvider, useOthers, useSelf } from "@liveblocks/react";
// import { useRouter } from "next/router";

// function Example() {
//   const users = useOthers();
//   const currentUser = useSelf();
//   const hasMoreUsers = users.length > 3;

//   return (
//     <main className="flex h-screen w-full select-none justify-center items-center">
//       <div className="flex pl-3">
//         {users.slice(0, 3).map(({ connectionId, info }) => {
//           return (
//             <Avatar key={connectionId} src={info.avatar} name={info.name} />
//           );
//         })}

//         {hasMoreUsers && (
//           <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-300 text-sm font-semibold text-gray-700">
//             +{users.length - 3}
//           </div>
//         )}

//         {currentUser && (
//           <div className="relative ml-8 first:ml-0">
//             <Avatar src={currentUser.info.avatar} name="You" />
//           </div>
//         )}
//       </div>
//     </main>
//   );
// }

// export function AllParticipants() {
//   const roomId = useExampleRoomId("liveblocks:examples:nextjs-live-avatars");

//   return (
//     <RoomProvider id={roomId}>
//       <Example />
//     </RoomProvider>
//   );
// }

// export async function getStaticProps() {
//   const API_KEY = process.env.NEXT_PUBLIC_LIVEBLOCK;
//   const API_KEY_WARNING = process.env.CODESANDBOX_SSE
//     ? `Add your secret key from https://liveblocks.io/dashboard/apikeys as the \`LIVEBLOCKS_SECRET_KEY\` secret in CodeSandbox.\n` +
//       `Learn more: https://github.com/liveblocks/liveblocks/tree/main/examples/nextjs-live-avatars#codesandbox.`
//     : `Create an \`.env.local\` file and add your secret key from https://liveblocks.io/dashboard/apikeys as the \`LIVEBLOCKS_SECRET_KEY\` environment variable.\n` +
//       `Learn more: https://github.com/liveblocks/liveblocks/tree/main/examples/nextjs-live-avatars#getting-started.`;

//   if (!API_KEY) {
//     console.warn(API_KEY_WARNING);
//   }

//   return { props: {} };
// }

// function useExampleRoomId(roomId: string) {
//   const { query } = useRouter();
//   const exampleRoomId = useMemo(() => {
//     return query?.exampleId ? `${roomId}-${query.exampleId}` : roomId;
//   }, [query, roomId]);

//   return exampleRoomId;
// }
