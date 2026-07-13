import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { TenantId } from '../common/tenant.decorator';
import { SearchHit, SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private readonly search: SearchService) {}

  @Get()
  run(
    @TenantId() tenantId: string,
    @Query('q') q: string,
    @Query('k') k?: string,
  ): Promise<SearchHit[]> {
    const query = (q ?? '').trim();
    if (query === '') {
      throw new BadRequestException('Query parameter "q" is required');
    }
    const topK = this.parseK(k);
    return this.search.search(tenantId, query, topK);
  }

  private parseK(k?: string): number {
    const parsed = Number.parseInt(k ?? '5', 10);
    if (Number.isNaN(parsed) || parsed < 1) {
      return 5;
    }
    return Math.min(parsed, 50);
  }
}
