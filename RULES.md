# Quy chuẩn dự án Management (Project Rules)

### 1. Code Convention

- Quy chuẩn chi tiết: [Handbook Vue 3 / TypeScript](./QUY_CHUAN_CODING_SOURCE_UI_VUE3_TYPESCRIPT.md). Khi có khác biệt, ưu tiên yêu cầu trực tiếp của người dùng, contract API và handbook này.
- Chỉ giữ comment giải thích lý do nghiệp vụ, ràng buộc hoặc workaround có căn cứ; không để dead code, log debug hoặc dữ liệu nhạy cảm trong source.
- Tên biến, hàm bắt buộc phải sử dụng **tiếng Anh** mang ý nghĩa rõ ràng.

### 2. Quy trình GIT & Branching

#### Đặt tên nhánh (Branch Naming)

- Luôn phải bắt đầu bằng: `feature/`, `bugfix/`, `hotfix/`, hoặc `refactor/`.
- Chỉ sử dụng **chữ thường (lowercase)** và dùng **dấu gạch ngang (-)** để phân tách các từ.
  - _Ví dụ:_ `feature/new-login`, `bugfix/header-styling`
- Chỉ sử dụng các ký tự chữ và số (`a-z`, `0-9`) và dấu gạch ngang. Tránh dấu chấm câu, khoảng trắng, dấu gạch dưới.
- **Không** sử dụng dấu gạch ngang liên tục (ví dụ: `feature--new-login`).
- **Không** kết thúc tên nhánh bằng dấu gạch ngang (ví dụ: `feature-new-login-`).

#### Một nhánh - Một nhiệm vụ (The Rule of One)

- Mỗi nhánh chỉ nên giải quyết **duy nhất một task** hoặc một User Story.
- **Lý do:** Khi gộp nhiều tính năng vào 1 nhánh, nếu 1 tính năng bị lỗi hoặc thay đổi yêu cầu, việc tách hoặc hoàn tác (revert) code sẽ cực kỳ phức tạp và rủi ro.

#### Commit & Pull Request

- **Commit trên nhánh:** Có thể viết bằng **tiếng Việt**.
- **Pull Request (PR):** Tiêu đề và nội dung sử dụng **tiếng Việt**.
- **Merge về nhánh Main:** **BẮT BUỘC** phải sử dụng cấu hình **Squash**.

#### Nội dung Squash (Khi merge về Main)

- **Bắt buộc** phải sử dụng **tiếng Anh**.
- **Tiêu đề** phải bắt đầu bằng các từ khóa chuẩn conventional commits:
  - `fix:`, `feat:`, `build:`, `chore:`, `ci:`, `docs:`, `style:`, `refactor:`, `perf:`, `test:`
  - _Ví dụ:_ `feat: add login functionality`
- **Tuyệt đối không** sử dụng các biến thể có scope như `feat(ui):` hay `feat(test):`.
- **Nội dung:** Cần tóm tắt ngắn gọn các thay đổi chính bằng các **gạch đầu dòng 1 cấp** (không lồng nhiều cấp).

### 3. Kiểm tra Biên dịch (Build Check)

- Trước khi hoàn tất hoặc đẩy code, chạy các kiểm tra không sinh bundle:
  ```bash
  npm run lint
  npm run type-check
  npm run lint:style
  npm run format:check
  ```
- **Mục tiêu:** Đảm bảo không còn lỗi biên dịch (Compile errors), lỗi biến chưa sử dụng (Unused variables), hay lỗi syntax thừa.
- Không chạy build sau mỗi lần chỉnh sửa theo yêu cầu của chủ dự án. Chỉ chạy build khi được yêu cầu trực tiếp; quy trình build trên CI vẫn giữ nguyên.
