# Deploy

Khi deploy, toàn bộ shop chạy trong **một container**: FastAPI vừa phục vụ API, ảnh trong `seed/images/`, vừa phục vụ bản React đã build (`frontend/dist`). Dữ liệu nằm trong file SQLite `/data/shop.db`, nên **bắt buộc gắn ổ đĩa lâu dài (volume) vào `/data`**; nếu không, mỗi lần deploy lại dữ liệu sẽ quay về hàng mẫu. Database mới sẽ tự seed 10 sản phẩm mẫu.

## Mật khẩu admin

Trang `/admin` và các API quản trị (sửa/xoá sản phẩm, xem/đổi trạng thái đơn, tổng quan) được bảo vệ bằng **một mật khẩu chung**, đặt qua biến môi trường `ADMIN_PASSWORD`. Đăng nhập một lần có hiệu lực 7 ngày; đổi mật khẩu sẽ đăng xuất mọi phiên. Phần cửa hàng (xem sản phẩm, đặt hàng, tra cứu đơn) vẫn công khai.

- **Container (Docker, Fly.io, Railway):** bắt buộc đặt `ADMIN_PASSWORD`, nếu không container sẽ không khởi động (để không lỡ deploy với admin bỏ ngỏ). Hãy dùng mật khẩu dài, ngẫu nhiên.
- **Chạy trên máy (`npm run dev`):** không đặt `ADMIN_PASSWORD` thì admin mở tự do như yêu cầu của challenge; đặt biến này nếu muốn thử màn hình đăng nhập.

## Fly.io

Cài [flyctl](https://fly.io/docs/flyctl/install/), đăng nhập, rồi ở thư mục gốc repo:

```bash
# 1. Đổi `app` trong fly.toml thành tên riêng, rồi tạo app (không deploy ngay)
fly launch --no-deploy --copy-config

# 2. Tạo volume cho database (1 GB, cùng region với fly.toml)
fly volumes create shop_data --region sin --size 1

# 3. Đặt mật khẩu admin (lưu dạng secret, không nằm trong repo)
fly secrets set ADMIN_PASSWORD='<mật-khẩu-dài-ngẫu-nhiên>'

# 4. Deploy
fly deploy
```

App sẽ chạy ở `https://<tên-app>.fly.dev`.

Reset về dữ liệu mẫu:

```bash
fly ssh console -C "python -c 'from backend.database import seed_db; seed_db()'"
```

## Railway

1. Tạo project mới từ GitHub repo. Railway tự nhận `Dockerfile`.
2. Trong service: **Settings → Volumes → Add volume**, mount path `/data`.
3. **Variables → New variable**: `ADMIN_PASSWORD` = mật khẩu dài, ngẫu nhiên.
4. **Settings → Networking → Generate domain**.

Railway tự đặt biến `PORT`; container đã đọc biến này.

## Chạy thử bản production trên máy

```bash
npm run build --workspace=frontend
uv run uvicorn backend.main:app --port 8080
```

Muốn thử đăng nhập admin trên máy, đặt mật khẩu trước khi chạy (PowerShell):

```powershell
$env:ADMIN_PASSWORD = "thu-nghiem"
```

Mở http://localhost:8080. Khi có `frontend/dist`, backend phục vụ luôn giao diện; khi dev bằng `npm run dev`, Vite vẫn phục vụ giao diện như cũ.
