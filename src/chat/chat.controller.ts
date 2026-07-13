import { Body, Controller, Post } from '@nestjs/common';
import { TenantId } from '../common/tenant.decorator';
import { ChatResult, ChatService } from './chat.service';
import { ChatDto } from './dto/chat.dto';

@Controller('chat')
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Post()
  ask(@TenantId() tenantId: string, @Body() dto: ChatDto): Promise<ChatResult> {
    return this.chat.ask(tenantId, dto.message, dto.k ?? 5);
  }
}
