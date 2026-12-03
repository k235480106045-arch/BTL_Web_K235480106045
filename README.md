# BÀI TẬP LỚN

## HỌC PHẦN: LẬP TRÌNH WEB

**TRƯỜNG ĐẠI HỌC KỸ THUẬT CÔNG NGHIỆP – ĐẠI HỌC THÁI NGUYÊN**

**Đề tài:** Xây dựng hạ tầng máy chủ đa tên miền và tích hợp RESTful API quản lý kết quả học tập

| Thông tin | Nội dung |
|---|---|
| Họ và tên | Chu Đặng Trung Long |
| Mã sinh viên | K235480106045 |
| Lớp | K59KTP.K01 |
| Học phần | Lập trình Web |
| Thư mục dự án | `BTL_Web_K235480106045` |
| Thời gian thực hiện | Tháng 12 năm 2026 |

**Thái Nguyên, tháng 12 năm 2026**

---

## MỤC LỤC

- [Giới thiệu đề tài](#giới-thiệu-đề-tài)
- [Bài tập 1 – Xây dựng hạ tầng và triển khai đa tên miền](#bài-tập-1--xây-dựng-hạ-tầng-và-triển-khai-đa-tên-miền)
- [Bài tập 2 – Xây dựng và tích hợp RESTful API](#bài-tập-2--xây-dựng-và-tích-hợp-restful-api)
- [Hướng dẫn triển khai lại](#hướng-dẫn-triển-khai-lại)
- [Kết luận](#kết-luận)

## GIỚI THIỆU ĐỀ TÀI

Bài tập lớn gồm hai nội dung có quan hệ kế thừa. Bài tập 1 xây dựng môi trường Linux trên Windows bằng WSL2, triển khai năm dịch vụ bằng Docker Compose và sử dụng Nginx để phục vụ hai website độc lập. Hai website được định tuyến ra Internet qua Cloudflare Tunnel. Bài tập 2 phát triển ba API trên Node-RED để xử lý điểm học phần, điểm trung bình học kỳ, điểm tích lũy và tiến độ tín chỉ; giao diện web sử dụng JavaScript để gửi yêu cầu và hiển thị kết quả.

| Website | Địa chỉ triển khai | Chức năng |
|---|---|---|
| Website 1 | [profile.trunglongk59kmt.id.vn](https://profile.trunglongk59kmt.id.vn) | Giới thiệu sinh viên và bài tập lớn |
| Website 2 | [app.trunglongk59kmt.id.vn](https://app.trunglongk59kmt.id.vn) | Quản lý kết quả học tập |

Các địa chỉ trên phụ thuộc vào máy chủ WSL, Docker, kết nối Internet và Tunnel đang hoạt động. Báo cáo ghi nhận quá trình triển khai và kiểm thử ngày 02–03/12/2026, không cam kết máy chủ luôn trực tuyến.

# BÀI TẬP 1 – XÂY DỰNG HẠ TẦNG VÀ TRIỂN KHAI ĐA TÊN MIỀN

## 1.1. Yêu cầu và kiến trúc hệ thống

Hệ thống được tổ chức thành năm container trên cùng một mạng Docker bridge. Nginx nhận yêu cầu HTTP từ Cloudflare Tunnel, phân biệt tên miền bằng `server_name` và phục vụ nội dung từ hai thư mục website. Node-RED cung cấp dịch vụ API ở cổng 1880. MariaDB là dịch vụ cơ sở dữ liệu và phpMyAdmin cung cấp giao diện quản trị. Trong phạm vi ứng dụng quản lý điểm của bài tập 2, dữ liệu người dùng được lưu tại trình duyệt bằng localStorage, chưa được lưu vào MariaDB.

| Dịch vụ | Image Docker | Cổng trên WSL | Nhiệm vụ |
|---|---|---|---|
| nginx | `nginx:stable-alpine` | `127.0.0.1:8080` | Virtual Host và Reverse Proxy |
| nodered | `nodered/node-red:latest` | `127.0.0.1:1880` | Xử lý API |
| mariadb | `mariadb:11.4` | Không ánh xạ ra host | Hệ quản trị CSDL |
| phpmyadmin | `phpmyadmin:5.2` | `127.0.0.1:8081` | Quản trị MariaDB |
| cloudflared | `cloudflare/cloudflared:latest` | Không cần ánh xạ | Kết nối Tunnel |

Chỉ hai website được công khai qua Tunnel. Giao diện quản trị Node-RED và phpMyAdmin không được cấu hình làm website công khai.

![Sơ đồ minh họa kiến trúc hệ thống (dựng từ cấu hình triển khai, không phải ảnh chụp).](images/MH01_kien_truc_he_thong.png)

*Hình 1. Sơ đồ minh họa kiến trúc hệ thống (dựng từ cấu hình triển khai, không phải ảnh chụp)..*

## 1.2. Bước 1 – Kiểm tra môi trường Windows

Trước khi cài đặt, kiểm tra phiên bản Windows và tình trạng hỗ trợ ảo hóa CPU thông qua `winver` và Task Manager. Máy sử dụng Windows 11; WSL và Docker chưa được cài tại thời điểm kiểm tra ban đầu.

![Thông tin phiên bản Windows 11](images/00a_phien_ban_Windows.png)

*Hình 2. Thông tin phiên bản Windows 11.*

![Kiểm tra CPU trong Task Manager](images/00b_kiem_tra_CPU.png)

*Hình 3. Kiểm tra CPU trong Task Manager.*

Trong PowerShell, kiểm tra các công cụ bằng các lệnh:

```powershell
wsl --status
wsl -l -v
docker --version
docker compose version
```

Thông báo chưa cài WSL và không nhận lệnh Docker cho thấy cần thiết lập môi trường từ đầu.

![Kết quả kiểm tra WSL và Docker trước khi cài đặt](images/00c_kiem_tra_truoc_cai_dat.png)

*Hình 4. Kết quả kiểm tra WSL và Docker trước khi cài đặt.*

## 1.3. Bước 2 – Cài WSL2 và Ubuntu

Chạy PowerShell với quyền quản trị và thực hiện:

```powershell
wsl --install -d Ubuntu-24.04
```

Windows cài các thành phần WSL và VirtualMachinePlatform; khởi động lại nếu hệ thống yêu cầu. Sau đó mở Ubuntu, tạo tài khoản Linux và mật khẩu.

![Cài thành phần WSL và VirtualMachinePlatform](images/01a_cai_dat_thanh_phan_WSL.png)

*Hình 5. Cài thành phần WSL và VirtualMachinePlatform.*

![Cài Ubuntu 24.04 và khởi tạo tài khoản Linux](images/01_cai_dat_WSL.png)

*Hình 6. Cài Ubuntu 24.04 và khởi tạo tài khoản Linux.*

Trong Terminal Ubuntu, kiểm tra:

```bash
cd ~
lsb_release -a
uname -r
pwd
wsl.exe -l -v
```

Kết quả xác nhận Ubuntu 24.04 LTS, kernel WSL2 và phân phối Ubuntu chạy ở phiên bản 2. Thư mục người dùng nằm trong hệ thống tệp Linux.

![Kiểm tra Ubuntu và WSL2](images/02_kiem_tra_moi_truong_Ubuntu.png)

*Hình 7. Kiểm tra Ubuntu và WSL2.*

## 1.4. Bước 3 – Cài Docker Engine và Docker Compose

Cập nhật danh sách gói và cài công cụ hỗ trợ tải khóa xác thực:

```bash
sudo apt update
sudo apt install -y ca-certificates curl
```

![Cập nhật danh sách gói Ubuntu](images/02a_cap_nhat_apt.png)

*Hình 8. Cập nhật danh sách gói Ubuntu.*

![Cài ca-certificates và curl](images/02b_cai_goi_ho_tro.png)

*Hình 9. Cài ca-certificates và curl.*

Tạo thư mục keyring, tải khóa GPG từ kho Docker và cấp quyền đọc:

```bash
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg   -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
ls -l /etc/apt/keyrings/docker.asc
```

![Tải và kiểm tra khóa GPG của Docker](images/03_khoa_GPG.png)

*Hình 10. Tải và kiểm tra khóa GPG của Docker.*

Cấu hình kho APT Docker cho Ubuntu 24.04 (noble), kiến trúc amd64. Nội dung cấu hình tương ứng:

```text
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: noble
Components: stable
Architectures: amd64
Signed-By: /etc/apt/keyrings/docker.asc
```

Lưu nội dung trên trong `/etc/apt/sources.list.d/docker.sources`, sau đó cập nhật kho và cài đặt:

```bash
sudo apt update
apt-cache policy docker-ce
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

![Kiểm tra kho phần mềm Docker](images/04_kho_phan_mem_Docker.png)

*Hình 11. Kiểm tra kho phần mềm Docker.*

Kiểm tra phiên bản và dịch vụ:

```bash
docker --version
docker compose version
sudo systemctl start docker
sudo systemctl status docker --no-pager
sudo docker run hello-world
```

Phiên bản được ghi nhận: Docker 29.10.1 và Docker Compose v5.8.1. Container hello-world phản hồi thành công, xác nhận Docker Engine có thể tải image và khởi chạy container.

![Phiên bản Docker và Docker Compose](images/06_phien_ban_Docker.png)

*Hình 12. Phiên bản Docker và Docker Compose.*

![Dịch vụ Docker ở trạng thái active (running)](images/07_trang_thai_Docker.png)

*Hình 13. Dịch vụ Docker ở trạng thái active (running).*

![Kiểm thử container hello-world](images/08_kiem_thu_Docker.png)

*Hình 14. Kiểm thử container hello-world.*

Để thao tác bằng tài khoản thường, thêm tài khoản hiện tại vào nhóm Docker và đăng nhập lại hoặc dùng `newgrp docker`:

```bash
sudo usermod -aG docker "$USER"
newgrp docker
docker ps
```

Nhóm Docker có quyền quản trị rất cao trên máy chủ; chỉ cấp cho tài khoản tin cậy.

## 1.5. Bước 4 – Khởi tạo cấu trúc dự án và Git

Cài Git và công cụ hiển thị cây thư mục:

```bash
sudo apt install -y git tree
git --version
tree --version
```

![Cài đặt và kiểm tra Git, tree](images/10_cai_dat_Git.png)

*Hình 15. Cài đặt và kiểm tra Git, tree.*

Tạo thư mục dự án có mã sinh viên:

```bash
mkdir -p ~/BTL_Web_K235480106045
cd ~/BTL_Web_K235480106045
mkdir -p nginx nodered images websites/profile websites/app
touch docker-compose.yml README.md .env.example .gitignore
touch nginx/nginx.conf websites/profile/index.html websites/profile/style.css
touch websites/app/index.html websites/app/style.css websites/app/script.js
git init -b main
```

Cấu trúc dự án sau khi xuất mã nguồn Node-RED:

```text
BTL_Web_K235480106045/
├── .env                  # lưu cục bộ, không commit
├── .env.example
├── .gitignore
├── README.md
├── docker-compose.yml
├── images/
├── nginx/
│   └── nginx.conf
├── nodered/
│   └── flows.json
└── websites/
    ├── profile/
    │   ├── index.html
    │   └── style.css
    └── app/
        ├── index.html
        ├── style.css
        └── script.js
```

![Khởi tạo cấu trúc thư mục dự án](images/11_cau_truc_du_an.png)

*Hình 16. Khởi tạo cấu trúc thư mục dự án.*

![Khởi tạo Git và thiết lập quy tắc bỏ qua tệp](images/12_khoi_tao_Git.png)

*Hình 17. Khởi tạo Git và thiết lập quy tắc bỏ qua tệp.*

Tệp `.gitignore` có nội dung:

```gitignore
.env
.env.*
!.env.example
node_modules/
nodered/data/
nodered/flows_cred.json
*.log
*.pem
*.key
```

Tệp `.env.example` chỉ mô tả các biến cần thiết:

```dotenv
MARIADB_ROOT_PASSWORD=
MARIADB_DATABASE=btl_web
MARIADB_USER=btl_user
MARIADB_PASSWORD=
TUNNEL_TOKEN=
```

Tạo tệp cấu hình riêng và kiểm tra Git bỏ qua:

```bash
cp .env.example .env
chmod 600 .env
git check-ignore .env
```

Điền mật khẩu và Token thật tại máy chủ, không lưu trong tài liệu hoặc repository công khai.

![Tạo tệp cấu hình mẫu và kiểm tra bảo mật .env](images/12a_bao_mat_env.png)

*Hình 18. Tạo tệp cấu hình mẫu và kiểm tra bảo mật .env.*

## 1.6. Bước 5 – Cấu hình Docker Compose

Tệp [docker-compose.yml](docker-compose.yml) định nghĩa năm dịch vụ, một mạng dùng chung và hai volume. Dưới đây là cấu hình triển khai tương ứng; tệp nguồn trong repository là căn cứ khi chạy thực tế.

```yaml
name: btl_web_k235480106045
services:
  nginx:
    image: nginx:stable-alpine
    container_name: btl_nginx
    restart: unless-stopped
    ports: ["127.0.0.1:8080:80"]
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./websites:/usr/share/nginx/html:ro
    networks: [web_network]
  nodered:
    image: nodered/node-red:latest
    container_name: btl_nodered
    restart: unless-stopped
    ports: ["127.0.0.1:1880:1880"]
    volumes: ["nodered_data:/data"]
    networks: [web_network]
  mariadb:
    image: mariadb:11.4
    container_name: btl_mariadb
    restart: unless-stopped
    environment:
      MARIADB_ROOT_PASSWORD: ${MARIADB_ROOT_PASSWORD}
      MARIADB_DATABASE: ${MARIADB_DATABASE}
      MARIADB_USER: ${MARIADB_USER}
      MARIADB_PASSWORD: ${MARIADB_PASSWORD}
    volumes: ["mariadb_data:/var/lib/mysql"]
    networks: [web_network]
  phpmyadmin:
    image: phpmyadmin:5.2
    container_name: btl_phpmyadmin
    restart: unless-stopped
    ports: ["127.0.0.1:8081:80"]
    environment:
      PMA_HOST: mariadb
      PMA_PORT: 3306
    depends_on: [mariadb]
    networks: [web_network]
  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: btl_cloudflared
    restart: unless-stopped
    command: tunnel --no-autoupdate run
    environment:
      TUNNEL_TOKEN: ${TUNNEL_TOKEN}
    depends_on: [nginx]
    networks: [web_network]
networks:
  web_network:
    driver: bridge
volumes:
  nodered_data:
  mariadb_data:
```

Docker DNS phân giải tên dịch vụ `nodered`, `mariadb` và `nginx` trong mạng nội bộ. Hai named volume duy trì dữ liệu của Node-RED và MariaDB khi container được tạo lại. Ánh xạ bind mount chế độ `ro` cho Nginx giúp container chỉ đọc các tệp website và cấu hình.

Kiểm tra cấu hình mà không in các biến bí mật:

```bash
docker compose config -q
docker compose config --services
docker compose config --networks
docker compose config --volumes
```

![Kiểm tra cấu hình và thành phần Docker Compose](images/13_kiem_tra_Docker_Compose.png)

*Hình 19. Kiểm tra cấu hình và thành phần Docker Compose.*

## 1.7. Bước 6 – Xây dựng hai website

Website Profile sử dụng HTML và CSS để giới thiệu bài tập lớn và thông tin sinh viên. Website App gồm HTML, CSS và JavaScript, hỗ trợ nhập điểm, quản lý danh sách học phần theo học kỳ và hiển thị thống kê. Hai website được tổ chức trong hai thư mục riêng, cùng hiển thị họ tên, mã sinh viên, lớp và tên học phần.

Đoạn HTML minh họa nội dung định danh (trích yếu, không thay thế tệp nguồn):

```html
<section>
  <h2>THÔNG TIN SINH VIÊN</h2>
  <p>Họ và tên: Chu Đặng Trung Long</p>
  <p>Mã sinh viên: K235480106045</p>
  <p>Lớp: K59KTP.K01</p>
  <p>Học phần: Lập trình Web</p>
</section>
```

Mã nguồn: [Profile HTML](websites/profile/index.html), [Profile CSS](websites/profile/style.css), [App HTML](websites/app/index.html), [App CSS](websites/app/style.css), [App JavaScript](websites/app/script.js).

![Danh sách tệp mã nguồn của hai website](images/14_ma_nguon_website.png)

*Hình 20. Danh sách tệp mã nguồn của hai website.*

## 1.8. Bước 7 – Cấu hình Nginx Virtual Host và Reverse Proxy

Nginx nhận yêu cầu tại cổng 80 trong container. Header Host được dùng để chọn khối server phù hợp. Cấu hình tương ứng với giai đoạn hoàn thiện tên miền và API:

```nginx
events {
    worker_connections 1024;
}
http {
    include /etc/nginx/mime.types;
    charset utf-8;
    sendfile on;

    server {
        listen 80 default_server;
        server_name _;
        return 404;
    }
    server {
        listen 80;
        server_name profile.localhost profile.trunglongk59kmt.id.vn;
        root /usr/share/nginx/html/profile;
        index index.html;
        location / {
            try_files $uri $uri/ =404;
        }
    }
    server {
        listen 80;
        server_name app.localhost app.trunglongk59kmt.id.vn;
        root /usr/share/nginx/html/app;
        index index.html;
        location / {
            try_files $uri $uri/ =404;
        }
        location /api/ {
            proxy_pass http://nodered:1880;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        }
    }
}
```

Cấu hình gốc được lưu tại [nginx/nginx.conf](nginx/nginx.conf). Khi chưa khởi chạy toàn bộ hệ thống, có thể chạy Node-RED trước để Nginx phân giải được upstream:

```bash
docker compose up -d nodered
docker compose run --rm --no-deps nginx nginx -t
```

![Khởi động Node-RED và kiểm tra cú pháp Nginx](images/16_kiem_tra_Nginx.png)

*Hình 21. Khởi động Node-RED và kiểm tra cú pháp Nginx.*

## 1.9. Bước 8 – Khởi động và kiểm thử các dịch vụ nội bộ

Khởi chạy các dịch vụ chưa cần Tunnel, sau đó kiểm tra trạng thái:

```bash
docker compose up -d nginx nodered mariadb phpmyadmin
docker compose ps
curl -I -H 'Host: profile.localhost' http://127.0.0.1:8080/
curl -I -H 'Host: app.localhost' http://127.0.0.1:8080/
```

Trên máy Windows, các địa chỉ nội bộ sử dụng là `http://profile.localhost:8080`, `http://app.localhost:8080`, `http://localhost:1880` (Node-RED) và `http://localhost:8081` (phpMyAdmin). Hai website được phân biệt bằng Host, không cần hai cổng Nginx khác nhau.

Ảnh kiểm tra cấu hình Nginx và hai Virtual Host sau khi bổ sung tên miền được trình bày ở mục 1.10. Bộ ảnh hiện tại chưa có ảnh riêng giao diện phpMyAdmin hoặc toàn cảnh năm container chạy ổn định.

## 1.10. Bước 9 – Cấu hình tên miền thực tế

Tên miền `trunglongk59kmt.id.vn` được quản lý thông qua nhà đăng ký Mắt Bão. Thêm tên miền vào Cloudflare, thay nameserver tại nhà đăng ký bằng hai nameserver Cloudflare chỉ định:

- `mario.ns.cloudflare.com`
- `tessa.ns.cloudflare.com`

Kiểm tra cập nhật DNS từ Ubuntu:

```bash
nslookup -type=NS trunglongk59kmt.id.vn 1.1.1.1
```

Kết quả tra cứu xác nhận cả hai nameserver.

![Kiểm tra nameserver bằng DNS 1.1.1.1](images/26_kiem_tra_NameServer.png)

*Hình 22. Kiểm tra nameserver bằng DNS 1.1.1.1.*

![Tên miền được kích hoạt trên Cloudflare](images/27_kich_hoat_Cloudflare.png)

*Hình 23. Tên miền được kích hoạt trên Cloudflare.*

Bổ sung hai tên miền công khai vào `server_name` của Nginx và tạo lại container để nhận tệp cấu hình mới:

```bash
docker compose up -d --force-recreate --no-deps nginx
docker compose exec nginx nginx -t
curl -I -H 'Host: profile.trunglongk59kmt.id.vn' http://127.0.0.1:8080/
curl -I -H 'Host: app.trunglongk59kmt.id.vn' http://127.0.0.1:8080/
```

Hai yêu cầu kiểm tra nội bộ trả về HTTP 200. Đây là kiểm tra định tuyến Virtual Host, chưa phải kiểm tra HTTPS qua Internet.

![Kiểm tra tên miền trong Nginx và phản hồi HTTP 200 nội bộ](images/28_cau_hinh_Nginx_ten_mien_that.png)

*Hình 24. Kiểm tra tên miền trong Nginx và phản hồi HTTP 200 nội bộ.*

## 1.11. Bước 10 – Triển khai Cloudflare Tunnel

Tạo Tunnel tên `BTL-Web-K235480106045` trên Cloudflare Zero Trust, lấy Token dành cho connector và lưu tại biến `TUNNEL_TOKEN` trong tệp `.env`. Không đưa Token vào mã nguồn.

Thiết lập hai Published application routes trên cùng Tunnel:

| Public hostname | Service |
|---|---|
| profile.trunglongk59kmt.id.vn | `http://nginx:80` |
| app.trunglongk59kmt.id.vn | `http://nginx:80` |

Không đặt điều kiện path riêng cho hai route. Cloudflare gửi lưu lượng về container Nginx qua kết nối outbound của cloudflared. Nginx tiếp tục xử lý dựa vào Host. Khởi chạy và kiểm tra:

```bash
docker compose up -d cloudflared
docker compose ps
docker compose logs --tail=30 cloudflared
```

Sau khi connector kết nối thành công, Tunnel hiển thị Healthy. Ảnh dưới ghi nhận trạng thái kết nối tại thời điểm trước khi hoàn thiện Published routes; việc truy cập tên miền công khai được kiểm tra ở bước tiếp theo.

![Tunnel Healthy với một replica](images/30_ket_noi_Cloudflare_Tunnel.png)

*Hình 25. Tunnel Healthy với một replica.*

## 1.12. Bước 11 – Kiểm thử hai website công khai

Mở hai URL HTTPS đã cấu hình trên trình duyệt. Website Profile hiển thị nội dung giới thiệu và thông tin cá nhân. Website App phục vụ giao diện quản lý điểm. Website App được kiểm thử thêm ở bài tập 2 bằng API qua HTTPS và thao tác trên giao diện.

```bash
curl -I https://profile.trunglongk59kmt.id.vn/
curl -I https://app.trunglongk59kmt.id.vn/
```

Kết quả triển khai được người thực hiện xác nhận đối với cả hai tên miền. Bộ ảnh hiện có ảnh Profile công khai, nhưng chưa có ảnh toàn màn hình App công khai kèm URL và Taskbar.

![Website Profile trên tên miền công khai](images/31_website_profile_public.png)

*Hình 26. Website Profile trên tên miền công khai.*

## 1.13. Tổng kết và bài học kinh nghiệm

| Sự cố trong quá trình thực hiện | Phương pháp khắc phục và bài học |
|---|---|
| Lệnh cài đặt Docker bị lỗi do nhập sai tên miền kho hoặc tên gói | Kiểm tra từng câu lệnh, khóa GPG và kết quả `apt-cache policy` trước khi cài. |
| Khởi tạo Git nhầm thư mục home | Xác định đường dẫn bằng `pwd`, chuyển về thư mục dự án và kiểm tra `git rev-parse --show-toplevel`. |
| Nginx trả về 404 sau khi cập nhật tên miền | Kiểm tra Host và `server_name`; tạo lại container khi tệp bind mount bị thay bằng inode mới. |
| Cloudflared khởi động lại liên tục với mã 255 | Kiểm tra biến Token tại môi trường chạy, tạo lại connector và kiểm tra log kết nối, không công khai Token. |
| DNS mặc định không phân giải tên miền | Kiểm tra nameserver bằng `nslookup` và sử dụng DNS 1.1.1.1, 1.0.0.1 trên Windows khi cần. |

Ảnh sau ghi lại lỗi trong quá trình khởi động, không phải trạng thái vận hành hoàn chỉnh.

![Cloudflared ở trạng thái Restarting (255) trước khi khắc phục](images/29a_loi_Cloudflared_Restarting.png)

*Hình 27. Cloudflared ở trạng thái Restarting (255) trước khi khắc phục.*

Qua bài tập 1, sinh viên hiểu rõ vai trò của hệ điều hành Linux, container, mạng bridge, volume, Virtual Host, DNS và Tunnel. Nginx là điểm điều phối lưu lượng, trong khi Cloudflare Tunnel tạo đường truy cập công khai mà không cần mở trực tiếp cổng dịch vụ trên router. Việc tách cấu hình bí mật khỏi Git giúp giảm nguy cơ lộ thông tin khi công khai repository.

# BÀI TẬP 2 – XÂY DỰNG VÀ TÍCH HỢP RESTFUL API

## 2.1. Bước 12 – Phân tích yêu cầu và xây dựng thuật toán

Ứng dụng quản lý kết quả học tập có ba nhóm xử lý: tính điểm học phần, tính GPA và thống kê tiến độ tín chỉ. Giao diện HTML/CSS/JavaScript gửi dữ liệu JSON đến Node-RED thông qua Nginx. Kết quả trả về được hiển thị trong các bảng và chỉ số tổng quan. Mã học phần được kiểm tra trùng lặp giữa các học kỳ; dữ liệu được lưu cục bộ bằng localStorage.

### 2.1.1. Thuật toán tính điểm học phần

Cho điểm thành phần `diem_tp`, điểm thi `diem_thi`, tỷ trọng thành phần `phantram_tp` và tỷ trọng thi `phantram_thi`. Điểm nằm trong [0, 10], mỗi tỷ trọng nằm trong [0, 100], tổng hai tỷ trọng bằng 100.

**Điểm hệ 10 = (Điểm thành phần × Tỷ trọng thành phần + Điểm thi × Tỷ trọng thi) / 100.**

Điểm hệ 10 được làm tròn một chữ số thập phân trước khi quy đổi. Bảng quy đổi được áp dụng trong phạm vi đề tài, không khẳng định là quy chế chính thức của trường:

| Điểm hệ 10 | Điểm chữ | Điểm hệ 4 |
|---|---|---:|
| 9,0–10,0 | A+ | 4,0 |
| 8,5–8,9 | A | 4,0 |
| 8,0–8,4 | B+ | 3,5 |
| 7,0–7,9 | B | 3,0 |
| 6,5–6,9 | C+ | 2,5 |
| 5,5–6,4 | C | 2,0 |
| 5,0–5,4 | D+ | 1,5 |
| 4,0–4,9 | D | 1,0 |
| 0,0–3,9 | F | 0,0 |

Học phần được coi là đạt khi điểm sau làm tròn từ 4,0 trở lên.

### 2.1.2. Thuật toán tính GPA học kỳ và tích lũy

Gọi `aᵢ` là điểm hệ 4 của học phần thứ i, `bᵢ` là điểm hệ 10 và `cᵢ` là số tín chỉ của học phần. Điểm trung bình có trọng số được tính như sau:

- GPA = Σ(aᵢ × cᵢ) / Σcᵢ.
- Điểm trung bình hệ 10 = Σ(bᵢ × cᵢ) / Σcᵢ.

GPA học kỳ tính trên các môn của học kỳ; GPA tích lũy tính trên toàn bộ học phần đã nhập, không lấy trung bình cộng các GPA học kỳ. Học phần F vẫn được tính vào mẫu số GPA nhưng không đóng góp tín chỉ đạt. Nếu không có học phần, GPA trả về `null` để phân biệt với GPA bằng 0.

| GPA hệ 4 | Xếp loại trong ứng dụng |
|---|---|
| Từ 3,60 | Xuất sắc |
| Từ 3,20 đến dưới 3,60 | Giỏi |
| Từ 2,50 đến dưới 3,20 | Khá |
| Từ 2,00 đến dưới 2,50 | Trung bình |
| Dưới 2,00 | Yếu |

Ứng dụng làm tròn GPA đến hai chữ số thập phân và xếp loại theo giá trị đã làm tròn.

### 2.1.3. Thuật toán thống kê tín chỉ

- Tín chỉ đăng ký: tổng tín chỉ các học phần.
- Tín chỉ tích lũy: tổng tín chỉ của các học phần đạt.
- Tín chỉ chưa đạt = Tín chỉ đăng ký − Tín chỉ tích lũy.
- Tín chỉ còn thiếu = max(0, Mục tiêu tín chỉ − Tín chỉ tích lũy).
- Tiến độ = min(100, Tín chỉ tích lũy / Mục tiêu tín chỉ × 100), khi mục tiêu lớn hơn 0.

Nếu chưa thiết lập mục tiêu (giá trị 0), hai chỉ số còn thiếu và tiến độ được trả về `null`. Mục tiêu do người dùng nhập, không cố định theo một chương trình đào tạo. Tiến độ tín chỉ không đồng nghĩa với đủ điều kiện tốt nghiệp.

## 2.2. Bước 13 – Xây dựng Backend bằng Node-RED

Mở `http://localhost:1880` và xây dựng ba luồng, mỗi luồng gồm HTTP In, Function và HTTP Response. HTTP In nhận POST JSON, Function thực hiện kiểm tra và xử lý dữ liệu, HTTP Response trả về kết quả theo mã trạng thái do Function thiết lập.

| Phương thức | Endpoint | Dữ liệu đầu vào |
|---|---|---|
| POST | `/api/diem` | Điểm thành phần, điểm thi và hai tỷ trọng |
| POST | `/api/gpa` | Danh sách học kỳ, học phần |
| POST | `/api/thongke` | Danh sách học kỳ, học phần, mục tiêu tín chỉ |

Quy ước phản hồi: HTTP 200 và `ok: 1` khi xử lý thành công; HTTP 400 và `ok: 0` với dữ liệu không hợp lệ. Các trường `msg` và `data` lần lượt chứa thông báo và dữ liệu kết quả (khi thành công). Mã nguồn đầy đủ của cả ba Function được lưu trong [nodered/flows.json](nodered/flows.json).

![Sơ đồ minh họa ba luồng Node-RED, tổng cộng chín Node](images/MH03_ba_luong_NodeRED.png)

*Hình 28. Sơ đồ minh họa ba luồng Node-RED, tổng cộng chín Node.*

### 2.2.1. API tính và quy đổi điểm

Cấu hình HTTP In: POST `/api/diem`; Function: tính và quy đổi điểm; HTTP Response: trả kết quả JSON, để trống Status code để sử dụng `msg.statusCode`. Function kiểm tra kiểu dữ liệu, miền giá trị và tổng tỷ trọng, sau đó áp dụng bảng quy đổi.

Đoạn JavaScript minh họa phần xử lý chính sau khi dữ liệu đã được kiểm tra:

```javascript
const d = msg.payload;
const diem = (d.diem_tp * d.phantram_tp + d.diem_thi * d.phantram_thi) / 100;
const he10 = Math.round((diem + Number.EPSILON) * 10) / 10;
const bang = [[9,"A+",4],[8.5,"A",4],[8,"B+",3.5],[7,"B",3],
              [6.5,"C+",2.5],[5.5,"C",2],[5,"D+",1.5],[4,"D",1],[0,"F",0]];
const q = bang.find(r => he10 >= r[0]);
msg.statusCode = 200;
msg.payload = {
    ok: 1, msg: "Tinh diem thanh cong!",
    data: {he10, diem_chu: q[1], he4: q[2], dat: he10 >= 4}
};
return msg;
```

Kiểm tra API trực tiếp:

```bash
curl -i -X POST http://localhost:1880/api/diem   -H 'Content-Type: application/json'   -d '{"diem_tp":8,"diem_thi":9,"phantram_tp":40,"phantram_thi":60}'
```

Kết quả Terminal ghi nhận HTTP 200, điểm hệ 10 bằng 8,6, điểm chữ A, hệ 4 bằng 4 và trạng thái đạt. Dữ liệu phản hồi:

```json
{"ok":1,"msg":"Tinh diem thanh cong!","data":{"he10":8.6,"diem_chu":"A","he4":4,"dat":true}}
```

![Luồng xử lý API tính điểm học phần](images/36_luong_API_tinh_diem.png)

*Hình 29. Luồng xử lý API tính điểm học phần.*

![Phản hồi HTTP 200 khi kiểm thử API tính điểm](images/37_kiem_thu_API_tinh_diem.png)

*Hình 30. Phản hồi HTTP 200 khi kiểm thử API tính điểm.*

### 2.2.2. API tính GPA

Cấu hình HTTP In: POST `/api/gpa`. Mỗi học kỳ có `id`, `ten` và mảng `monhoc`. Mỗi học phần có `id`, `ma`, `ten`, `tinchi` và `diem`. Function kiểm tra số tín chỉ nguyên dương, điểm trong [0, 10], mã học phần hợp lệ và không trùng. Sau khi quy đổi điểm, Function tính tổng có trọng số cho từng học kỳ và toàn bộ học phần.

Trích yếu thuật toán tổng hợp:

```javascript
let tc = 0, dat = 0, s4 = 0, s10 = 0;
for (const m of ds) {
    tc += m.tinchi;
    if (m.dat) dat += m.tinchi;
    s4 += m.he4 * m.tinchi;
    s10 += m.he10 * m.tinchi;
}
const gpa = tc ? tron(s4 / tc, 2) : null;
const he10 = tc ? tron(s10 / tc, 2) : null;
```

Trong đó `ds` là danh sách học phần đã quy đổi, `tron` là hàm làm tròn. Phản hồi gồm mảng `data.hocky` và đối tượng `data.tong`.

Dữ liệu kiểm thử gồm hai học kỳ:

| Học kỳ | Môn học | Tín chỉ | Điểm hệ 10 | Hệ 4 |
|---|---|---:|---:|---:|
| HK1 | Lập trình Web | 3 | 8,6 | 4,0 |
| HK1 | Cơ sở dữ liệu | 2 | 7,5 | 3,0 |
| HK2 | Tiếng Anh | 1 | 3,0 | 0,0 |

```bash
curl -i -X POST http://localhost:1880/api/gpa   -H 'Content-Type: application/json'   -d '{"hocky":[{"id":"HK1","ten":"Hoc ky 1","monhoc":[{"id":"M1","ma":"WEB","ten":"Lap trinh Web","tinchi":3,"diem":8.6},{"id":"M2","ma":"CSDL","ten":"Co so du lieu","tinchi":2,"diem":7.5}]},{"id":"HK2","ten":"Hoc ky 2","monhoc":[{"id":"M3","ma":"TA","ten":"Tieng Anh","tinchi":1,"diem":3}]}]}'
```

Kết quả thực tế HTTP 200: HK1 GPA = 3,60, HK2 GPA = 0,00, GPA tích lũy = 3,00, điểm hệ 10 tích lũy = 7,30; 6 tín chỉ đăng ký, 5 đạt, 1 chưa đạt, xếp loại Khá. Kết quả phù hợp với công thức (4 × 3 + 3 × 2 + 0 × 1) / 6 = 3,00.

![Luồng xử lý API tính GPA](images/38_luong_API_GPA.png)

*Hình 31. Luồng xử lý API tính GPA.*

![Kiểm thử API GPA với hai học kỳ](images/39_kiem_thu_API_GPA.png)

*Hình 32. Kiểm thử API GPA với hai học kỳ.*

### 2.2.3. API thống kê tín chỉ

Cấu hình HTTP In: POST `/api/thongke`. Dữ liệu học kỳ có cấu trúc như API GPA, bổ sung `muctieu` là số tín chỉ yêu cầu. Function thống kê tín chỉ đạt, chưa đạt, còn thiếu và tiến độ.

Đoạn mã minh họa phép tính sau khi xác định `dat` và kiểm tra `muctieu`:

```javascript
const conthieu = muctieu > 0 ? Math.max(0, muctieu - dat) : null;
const tiendo = muctieu > 0
    ? Math.min(100, Math.round(dat / muctieu * 1000) / 10)
    : null;
```

Với bộ dữ liệu ở mục 2.2.2 và mục tiêu 150 tín chỉ, kết quả ghi nhận HTTP 200, đạt 5 tín chỉ, chưa đạt 1, còn thiếu 145, tiến độ 3,3% (làm tròn một chữ số thập phân).

![Luồng xử lý API thống kê tín chỉ trước khi hoàn tất Deploy](images/40_luong_API_thongke.png)

*Hình 33. Luồng xử lý API thống kê tín chỉ trước khi hoàn tất Deploy.*

![Kiểm thử API thống kê tín chỉ sau khi Deploy](images/41_kiem_thu_API_thongke.png)

*Hình 34. Kiểm thử API thống kê tín chỉ sau khi Deploy.*

## 2.3. Bước 14 – Định tuyến API qua Nginx Reverse Proxy

Trình duyệt gửi yêu cầu đến cùng tên miền HTTPS của Website App. Nginx chuyển các yêu cầu có tiền tố `/api/` tới Node-RED qua mạng Docker. `proxy_pass` không có phần URI bổ sung nên đường dẫn `/api/diem`, `/api/gpa` hoặc `/api/thongke` được giữ nguyên.

```nginx
location /api/ {
    proxy_pass http://nodered:1880;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

![Sơ đồ minh họa luồng gửi yêu cầu và trả kết quả API](images/MH02_luong_xu_ly_API.png)

*Hình 35. Sơ đồ minh họa luồng gửi yêu cầu và trả kết quả API.*

Kiểm tra cấu hình đang chạy:

```bash
docker compose exec nginx nginx -T 2>&1 | grep -A 7 'location /api/'
```

![Kiểm tra location và proxy_pass trong cấu hình Nginx](images/43_cau_hinh_Reverse_Proxy.png)

*Hình 36. Kiểm tra location và proxy_pass trong cấu hình Nginx.*

Kiểm thử qua Nginx nội bộ và tên miền HTTPS thật:

```bash
curl -i -X POST http://app.localhost:8080/api/diem   -H 'Content-Type: application/json'   -d '{"diem_tp":8,"diem_thi":9,"phantram_tp":40,"phantram_thi":60}'

curl -i -X POST https://app.trunglongk59kmt.id.vn/api/diem   -H 'Content-Type: application/json'   -d '{"diem_tp":8,"diem_thi":9,"phantram_tp":40,"phantram_thi":60}'
```

Kết quả ghi nhận HTTP/1.1 200 qua Nginx và HTTP/2 200 qua HTTPS công khai, Content-Type là JSON. Phản hồi HTTPS ngày 03/12/2026 có header `server: cloudflare`, xác nhận yêu cầu đi qua Cloudflare. Ảnh chụp hai lần kiểm tra chưa hiển thị toàn bộ thân JSON, do đó cần bổ sung ảnh đầy đủ nếu dùng làm bằng chứng giá trị phản hồi.

![Phản hồi HTTP 200 qua Nginx nội bộ](images/44_kiem_thu_API_qua_Nginx.png)

*Hình 37. Phản hồi HTTP 200 qua Nginx nội bộ.*

![Phản hồi HTTP/2 200 qua tên miền HTTPS thật](images/45_kiem_thu_API_qua_HTTPS.png)

*Hình 38. Phản hồi HTTP/2 200 qua tên miền HTTPS thật.*

## 2.4. Bước 15 – Tích hợp Frontend và Backend

JavaScript trong [websites/app/script.js](websites/app/script.js) gửi yêu cầu POST với header `Content-Type: application/json`. URL dạng tương đối `/api/diem`, `/api/gpa`, `/api/thongke` giữ nguyên origin của trang web. Vì vậy trình duyệt không cần gọi trực tiếp cổng 1880 hoặc một địa chỉ HTTP từ trang HTTPS; cơ chế này tránh phát sinh CORS và Mixed Content trong cách triển khai hiện tại.

Đoạn mã minh họa cơ chế gọi API và hiển thị điểm:

```javascript
async function goi_api(url, data) {
    const response = await fetch(url, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok || result.ok !== 1) {
        throw new Error(result.msg || "Loi API");
    }
    return result.data;
}

// Ví dụ gọi API từ hàm xử lý sự kiện bất đồng bộ:
const kq = await goi_api("/api/diem", {
    diem_tp: 8, diem_thi: 9, phantram_tp: 40, phantram_thi: 60
});
document.getElementById("he10").textContent = kq.he10;
document.getElementById("diem_chu").textContent = kq.diem_chu;
document.getElementById("he4").textContent = kq.he4;
```

Giao diện quản lý học kỳ và học phần lưu trạng thái trong localStorage với khóa `BTL_Web_K235480106045`. Khi dữ liệu thay đổi, ứng dụng gọi hai API GPA và thống kê để tính toán lại. Nếu API chưa kết nối được, dữ liệu nhập vẫn được giữ cục bộ để người dùng có thể thử lại.

Sinh viên đã xác nhận thử tính điểm trực tiếp trên Website App thành công. Ảnh riêng minh chứng chức năng này chưa có trong bộ ảnh hiện tại.

## 2.5. Bước 16 – Kiểm thử giao diện và đánh giá kết quả

### 2.5.1. Quản lý học kỳ và học phần

Tạo học kỳ, nhập mã học phần, tên, tín chỉ và điểm hệ 10. Danh sách môn học có các chức năng sửa và xóa. Các kết quả quy đổi và thống kê được cập nhật theo dữ liệu trả về của API.

![Giao diện quản lý danh sách học phần theo học kỳ](images/47_quan_ly_mon_hoc.png)

*Hình 39. Giao diện quản lý danh sách học phần theo học kỳ.*

### 2.5.2. GPA và tiến độ tín chỉ trên giao diện

Thiết lập mục tiêu 150 tín chỉ để thử chức năng thống kê. Trong ảnh chụp hiện có, giao diện hiển thị 144 tín chỉ còn thiếu, tiến độ 4,0% và một học kỳ có GPA 4,00. Điều này tương ứng 6 tín chỉ đã tích lũy trên mục tiêu 150. Số liệu này là dữ liệu thử khác với bộ dữ liệu curl gồm 5 tín chỉ đạt; không dùng lẫn hai bộ kết quả.

![Giao diện tiến độ tín chỉ và biểu đồ GPA với dữ liệu thử](images/49_tien_do_tot_nghiep.png)

*Hình 40. Giao diện tiến độ tín chỉ và biểu đồ GPA với dữ liệu thử.*

### 2.5.3. Tổng hợp kiểm thử

| Nội dung | Kết quả ghi nhận | Căn cứ |
|---|---|---|
| POST `/api/diem` | 200, 8,6; A; 4,0 | Kết quả curl đã ghi nhận |
| POST `/api/gpa` | 200, GPA tích lũy 3,00; 5/6 TC đạt | Kết quả curl và ảnh |
| POST `/api/thongke` | 200, còn 145 TC; 3,3% | Ảnh kiểm thử curl |
| Reverse Proxy nội bộ | HTTP 200 | Ảnh kiểm thử |
| Reverse Proxy HTTPS | HTTP/2 200, JSON | Header và ảnh kiểm thử |
| Tính điểm trên giao diện | Người thực hiện xác nhận thành công | Chưa có ảnh riêng |
| Thêm học kỳ và môn học | Người thực hiện xác nhận; có ảnh danh sách | Ảnh giao diện |
| GPA nhiều học kỳ, sửa/xóa, lưu dữ liệu | Đã xác nhận hoàn thành bước kiểm thử | Chưa có ảnh riêng cho từng trường hợp |
| Tiến độ tín chỉ | 4,0% với mục tiêu 150 TC | Ảnh giao diện |

Các trường hợp kiểm tra dữ liệu sai như điểm ngoài [0, 10], tổng tỷ trọng khác 100%, tín chỉ không hợp lệ và trùng mã học phần được xử lý trong thuật toán. Bộ ảnh hiện có chưa ghi riêng phản hồi lỗi cho từng trường hợp, do đó không coi các trường hợp này là đã có minh chứng độc lập.

## 2.6. Bước 17 – Xuất mã nguồn và chuẩn bị repository

Mã nguồn Node-RED trong named volume cần được xuất ra thư mục dự án để có thể xem và nhập lại:

```bash
cd ~/BTL_Web_K235480106045
mkdir -p nodered
docker cp btl_nodered:/data/flows.json ./nodered/flows.json
python3 -c 'import json; d=json.load(open("nodered/flows.json")); print("So Node xu ly:",sum(n["type"] in ["http in","function","http response"] for n in d)); print("Danh sach API:",[n["url"] for n in d if n["type"]=="http in"])'
```

Kết quả: 9 Node xử lý, 3 endpoint `/api/diem`, `/api/gpa`, `/api/thongke`.

![Xuất flows.json và kiểm tra số lượng Node, endpoint](images/50_xuat_ma_nguon_NodeRED.png)

*Hình 41. Xuất flows.json và kiểm tra số lượng Node, endpoint.*

Kiểm tra các tệp trước khi công khai:

```bash
git check-ignore .env
git add --dry-run .
```

Danh sách dự kiến gồm mã nguồn, cấu hình mẫu, README và 41 tệp ảnh. Tệp `.env` không xuất hiện. Các ảnh có thông tin tài khoản được giữ riêng, không đưa vào repository. Các thao tác commit và push thực hiện sau khi hoàn tất báo cáo và rà soát nội dung bí mật.

## 2.7. Tổng kết và bài học kinh nghiệm

| Sự cố | Cách xử lý và bài học |
|---|---|
| Node-RED trả 404 `Cannot POST /api/diem` | Kiểm tra phương thức, đường dẫn HTTP In, lưu cấu hình bằng Done và Deploy để endpoint có hiệu lực. |
| Function GPA báo lỗi JavaScript | Thay Function bằng Node JSON đã kiểm tra cú pháp và thuật toán, nối lại các Node, Deploy và kiểm thử qua curl. |
| Terminal báo `command not found` khi dán JSON kết quả | Phân biệt dữ liệu JSON phản hồi với câu lệnh shell; chỉ thực thi lệnh curl để kiểm thử. |
| Tích hợp API qua hai địa chỉ khác origin có thể gây lỗi trình duyệt | Sử dụng URL tương đối và Nginx Reverse Proxy để trình duyệt gọi API cùng origin. Đây là biện pháp thiết kế phòng ngừa, không phải lỗi CORS đã ghi nhận. |

Bài tập 2 giúp sinh viên nắm được quy trình thiết kế một API từ dữ liệu đầu vào, thuật toán xử lý đến định dạng phản hồi. Việc kiểm thử trực tiếp Node-RED trước, tiếp theo qua Nginx và cuối cùng trên giao diện giúp khoanh vùng lỗi theo từng tầng. Kết quả GPA cần được tính theo số tín chỉ, không dùng trung bình cộng đơn giản giữa các học kỳ.

# HƯỚNG DẪN TRIỂN KHAI LẠI

Trên Ubuntu có Docker và Docker Compose, tải repository về, chuyển tới thư mục dự án, sao chép `.env.example` thành `.env` và điền mật khẩu phù hợp cùng Token Tunnel riêng. Không dùng Token của người khác hoặc công khai Token.

```bash
cp .env.example .env
chmod 600 .env
sudo systemctl start docker
docker compose up -d nginx nodered mariadb phpmyadmin
docker compose ps
```

Với một named volume Node-RED mới, `flows.json` trong repository chưa tự động được nạp. Mở `http://localhost:1880`, chọn Import, nhập tệp `nodered/flows.json` và Deploy. Nếu hệ thống đã có luồng thì kiểm tra trước để không tạo endpoint trùng. Thiết lập hai route trong Cloudflare Tunnel của máy triển khai, sau đó chạy:

```bash
docker compose up -d cloudflared
docker compose ps
```

Nếu chỉ chạy nội bộ, không cần Token hoặc container cloudflared. Nếu dùng tên miền khác, sửa `server_name` trong Nginx và route tương ứng. Không dùng `docker compose down -v` nếu muốn giữ dữ liệu volume. Sau khi tắt máy, khởi động lại WSL, Docker và các container để website công khai hoạt động trở lại.

# KẾT LUẬN

Bài tập lớn đã xây dựng được mô hình triển khai web đa tên miền bằng WSL2, Docker Compose, Nginx và Cloudflare Tunnel, đồng thời phát triển ba RESTful API bằng Node-RED phục vụ bài toán quản lý kết quả học tập. Các kiểm thử ghi nhận phản hồi HTTP thành công qua Node-RED, Nginx và HTTPS công khai; giao diện có khả năng hiển thị kết quả xử lý và thống kê tín chỉ.

Hạn chế của hệ thống hiện tại là lưu dữ liệu tại localStorage, chưa có đồng bộ nhiều thiết bị, tài khoản người dùng hoặc cơ chế xử lý học lại/cải thiện điểm. MariaDB và phpMyAdmin được triển khai như thành phần hạ tầng, chưa tích hợp vào nghiệp vụ quản lý điểm. Bảng quy đổi và mục tiêu tín chỉ là quy tắc của ứng dụng trong phạm vi bài tập, không thay thế quy chế đào tạo chính thức. Hướng phát triển tiếp theo là lưu dữ liệu trong MariaDB, xác thực người dùng, mở rộng quy tắc tính điểm và tăng cường kiểm soát truy cập API.

**Lưu ý về minh chứng:** Bộ tài liệu hiện có 38 ảnh thực tế trích nguyên từ Word và ba sơ đồ minh họa. Một số ảnh chỉ chụp vùng làm việc, thiếu Taskbar, thời gian hoặc URL; ảnh kiểm tra năm container đang chạy ổn định, giao diện phpMyAdmin, hai Published routes, DNS của hai tên miền và các chức năng giao diện chưa có đầy đủ. Cần bổ sung ảnh chụp toàn màn hình thực tế để đáp ứng quy chuẩn của đề bài; sơ đồ không thay thế ảnh minh chứng.
