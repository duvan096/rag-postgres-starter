import { Global, Module } from '@nestjs/common';
import { AI_PROVIDER } from './ai-provider.interface';
import { OpenAiProviderService } from './openai-provider.service';

@Global()
@Module({
  providers: [{ provide: AI_PROVIDER, useClass: OpenAiProviderService }],
  exports: [AI_PROVIDER],
})
export class EmbeddingsModule {}
