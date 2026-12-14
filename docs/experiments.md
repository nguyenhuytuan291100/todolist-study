ID	Giả thuyết cần kiểm chứng	Tiêu chí PASS
E01	TypeScript tương thích Node.js	Dev, typecheck, build và runtime thành công   Not tested
E02	Prisma quản lý được PostgreSQL	Migration trên DB mới thành công, schema diff rỗng  Not tested
E03	Session có thể lưu trong PostgreSQL	Restart backend không mất session  Not tested
E04	React giao tiếp được Express	Gửi và nhận JSON qua /api  Not tested
E05	Reverse proxy và HTTPS tương thích	Reload SPA thành công, cookie Secure hoạt động  Not tested
E06	Docker đảm bảo tính nhất quán môi trường	Build sạch, healthcheck đạt, dữ liệu không mất khi tái tạo container  Not tested
E07	Project có thể build tự động	CI thành công trên runner sạch  Not tested