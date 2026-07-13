import { Body, Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common';
import { TenantId } from '../common/tenant.decorator';
import { DocumentsService, DocumentSummary } from './documents.service';
import { CreateDocumentDto } from './dto/create-document.dto';

@Controller('documents')
export class DocumentsController {
  constructor(private readonly documents: DocumentsService) {}

  @Post()
  create(
    @TenantId() tenantId: string,
    @Body() dto: CreateDocumentDto,
  ): Promise<DocumentSummary> {
    return this.documents.create(tenantId, dto);
  }

  @Get()
  list(@TenantId() tenantId: string): Promise<DocumentSummary[]> {
    return this.documents.list(tenantId);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@TenantId() tenantId: string, @Param('id') id: string): Promise<void> {
    return this.documents.remove(tenantId, id);
  }
}
