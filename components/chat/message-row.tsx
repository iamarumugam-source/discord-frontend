import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip"
import { memo } from "react"
import type { Message } from "@/lib/api/messages"
import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Message as ChatMessage,
  MessageGroup,
  MessageAvatar,
  MessageContent,
} from "@/components/ui/message"

function avatarColor(author: string) {
  let hash = 0
  for (const char of author) {
    hash = (Math.imul(hash, 31) + char.charCodeAt(0)) | 0
  }
  return `hsl(${(hash * 137.508) % 360} 62% 34%)`
}

export const MessageRow = memo(
  function MessageRow({ messages }: { messages: Message[] }) {
    const { author, avatarUrl } = messages[0]
    return (
      <MessageGroup role="group" className="gap-1">
        {messages.map(({ id, content }, index) => (
          <ChatMessage key={id} className="group/item pl-10 first:pl-0">
            {index === 0 && (
              <MessageAvatar className="self-start focus-within:ring-2 focus-within:ring-ring">
                <Tooltip>
                  <TooltipTrigger aria-label={author} className="rounded-full">
                    <Avatar>
                      {avatarUrl && <AvatarImage src={avatarUrl} alt={author} />}
                      <AvatarFallback
                        className="text-xs font-semibold text-white"
                        style={{ backgroundColor: avatarColor(author) }}
                      >
                        {Array.from(author)[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </TooltipTrigger>
                  <TooltipContent side="top">{author}</TooltipContent>
                </Tooltip>
              </MessageAvatar>
            )}
            <MessageContent>
              <Bubble variant="muted">
                <BubbleContent className="whitespace-pre-wrap group-not-first/item:rounded-tl-md group-not-last/item:rounded-bl-md">
                  {content}
                </BubbleContent>
              </Bubble>
            </MessageContent>
          </ChatMessage>
        ))}
      </MessageGroup>
    )
  },
  (prev, next) =>
    prev.messages.length === next.messages.length &&
    prev.messages.every((message, i) => message === next.messages[i])
)
