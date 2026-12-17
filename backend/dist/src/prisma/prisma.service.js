"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
let PrismaService = class PrismaService extends client_1.PrismaClient {
    async onModuleInit() {
        await this.$connect();
        try {
            await this.$queryRawUnsafe(`PRAGMA journal_mode = WAL;`);
            await this.$queryRawUnsafe(`PRAGMA synchronous = NORMAL;`);
            await this.$queryRawUnsafe(`PRAGMA busy_timeout = 30000;`);
            await this.$queryRawUnsafe(`PRAGMA temp_store = MEMORY;`);
            await this.$queryRawUnsafe(`PRAGMA cache_size = -64000;`);
        }
        catch (err) {
            console.warn('⚠️ [PrismaService] SQLite PRAGMA initialization notice:', err);
        }
        console.log('✅ [PrismaService] Connected to POS Database successfully (WAL mode enabled, busy_timeout=30s).');
    }
    async onModuleDestroy() {
        await this.$disconnect();
        console.log('🛑 [PrismaService] Disconnected from POS Database.');
    }
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = __decorate([
    (0, common_1.Injectable)()
], PrismaService);
//# sourceMappingURL=prisma.service.js.map