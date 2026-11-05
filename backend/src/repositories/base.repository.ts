import { prisma } from '../config/database';

export class BaseRepository<T = any> {
  protected modelName: string = '';

  constructor(modelName?: string) {
    if (modelName) this.modelName = modelName;
  }

  async findById(id: string, include?: any): Promise<T | null> {
    return (prisma as any)[this.modelName].findUnique({
      where: { id },
      include,
    }) as Promise<T | null>;
  }

  async findMany(where: any = {}, include?: any, orderBy?: any): Promise<T[]> {
    return (prisma as any)[this.modelName].findMany({
      where,
      include,
      orderBy,
    }) as Promise<T[]>;
  }

  async create(data: any): Promise<T> {
    return (prisma as any)[this.modelName].create({ data }) as Promise<T>;
  }

  async update(id: string, data: any): Promise<T> {
    return (prisma as any)[this.modelName].update({
      where: { id },
      data,
    }) as Promise<T>;
  }

  async delete(id: string): Promise<T> {
    return (prisma as any)[this.modelName].delete({
      where: { id },
    }) as Promise<T>;
  }

  async transaction<R>(callback: (tx: any) => Promise<R>): Promise<R> {
    return prisma.$transaction(callback);
  }
}
