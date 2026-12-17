import { Injectable } from '@nestjs/common';

@Injectable()
export class IdentityService {
  create(_input: unknown) {
    return 'This action adds a new identity';
  }

  findAll() {
    return `This action returns all identity`;
  }

  findOne(id: number) {
    return `This action returns a #${id} identity`;
  }

  update(id: number, _input: unknown) {
    return `This action updates a #${id} identity`;
  }

  remove(id: number) {
    return `This action removes a #${id} identity`;
  }
}
