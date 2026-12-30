# AI CODING GUIDE

## Nguồn duy nhất

Quy chuẩn dùng chung: `QUY_CHUAN_CODING_SOURCE_UI_ASP.md`. Không tham chiếu file hướng dẫn AI khác.
khi code tuân thủ quy chuẩn nhưng phải siêu tối ưu về token không lãng phí nhé
Ưu tiên: yêu cầu hiện tại → source thật → section quy chuẩn → 1–2 module tương tự → best practice.

## Cách tra để ít token

1. Xác định đúng nhu cầu trong bảng.
2. Mục nguyên dùng `rg -n "^## <số>\."`; mục con dùng `rg -n "^### <số>\."`.
3. Chỉ đọc từ heading đó đến heading cùng cấp kế tiếp; không đọc toàn file.
4. Chỉ đọc nhiều section khi task thật sự giao nhau; chỉ đọc rộng khi tạo module, refactor nhiều tầng hoặc sửa Core/Shared.
5. Dữ liệu backend: mở Model/ViewModel, Service và contract thật của đúng domain; tối đa 1–2 module mẫu.
6. Không lặp tìm kiếm, kế hoạch, nội dung file hoặc kết quả đã biết. Ghi nhớ kết quả trong cùng task.

## Thực thi

Trước sửa: xác định module/tầng/file → tra section → xem source thật/helper có sẵn.
Khi sửa: patch nhỏ, đúng tầng/style; không tự tạo abstraction; không sửa Core/Shared/Vendor ngoài phạm vi.
Sau sửa: rà diff và phụ thuộc trực tiếp → bỏ code dư → build/test theo rủi ro → kiểm tra encoding.

Khi user nói “đúng/theo quy chuẩn”: bắt buộc tra đúng section trước khi sửa.
Khi user nói “test kỹ”: kiểm tra contract, payload/content-type, model binding, BFF body, API response; build và test luồng thật nếu môi trường cho phép.
Không gắn `[FromForm]`, `[FromQuery]`, `[FromBody]`, `[FromRoute]`... lên parameter; nếu bind lỗi, kiểm tra request và pattern source trước.

## Quy tắc nạp sẵn

- Naming: `{Module}Controller`, `S_/IS_`, `M_/EM_/VM_`; JS PascalCase; list `_listX`; ID hậu tố `Id`; object đơn hậu tố `Obj`; jQuery `$...Elm`; HTML id `loại_chức_năng`.
- JS: state → ready/load → render → add/edit → submit → delete/status; hàm normalize → validate → early return → API → UI.
- Null: dùng `?.`, `??`; ID mới `0`; `-1` chỉ khi contract quy định; nullable/default thống nhất Controller–Service.
- API: `{result,data,data2nd,error}`; `1` success, `0` failure, `-1` fatal. Endpoint/body/query ở `S_*`; Controller không build API URL.
- Dropdown: Controller gọi Service, map option, giữ selected ID; API null/lỗi dùng list rỗng.
- Không dùng object JS như dictionary qua `obj[key]`; ưu tiên list object + `find/some/filter`.
- Giữ UTF-8; thấy mojibake phải kiểm tra trước khi ghi.

## Phạm vi sửa

- Feature: Controller/Views/`S_*`/Models/ViewModels/`wwwroot/controllers/**`/`wwwroot/css/pages/**`.
- Shared: rà toàn source trước/sau khi sửa layout, utility, hook, mapper, `Program.cs`.
- Core: chỉ sửa khi task thật sự thuộc hạ tầng.
- Cấm sửa vendor, minified, `wwwroot/core/lib/**`, `wwwroot/core/compress/**`, compiled assets.

## Bảng tra chi tiết

| Nhu cầu | Mục |
|---|---|
| Cách đọc, ưu tiên, triết lý | `0–0.3` |
| UTF-8, mojibake | `1–1.3` |
| Kiến trúc, cây thư mục | `2–4.16` |
| Quyền sửa feature/shared/core/vendor | `5–5.4`, `94` |
| Area, URL, route, DI | `6–8` |
| Auth, session, claim, BaseController | `9–10.1` |
| Naming file/JS/HTML/C# | `11–16` |
| Thứ tự file JS, chia cụm, cấu trúc hàm | `17–19.3` |
| Null, `||`/`??`, ID/default/nullable | `20–20.2` |
| Response envelope, Service gọi API | `21–22` |
| Hook CRUD và kiểm tra hook tồn tại | `23–23.1` |
| Get data/modal/panel | `24–26` |
| Submit/delete/status/callback | `27–30` |
| Error, validation, helper/date/DOM/editor | `31–37` |
| Bộ CRUD Model→Service→Controller→View→JS | `38–44.1` |
| Render tay/DataTable | `45–48` |
| Modal, Select2, maxlength, panel, multi-row | `49–53` |
| Datepicker, datetime-local | `54–55` |
| Event partial, preventDefault, onclick | `56–58` |
| Bootstrap, template, CSS | `59–62` |
| Layout và partial Styles/Scripts/Validation/Modal | `63–68` |
| Report, chart lifecycle | `69–71` |
| Thư viện mới/page-specific/version | `72–74` |
| Model, EM, Service, Controller, async | 75–80 |
| Cấm binding attribute, PUT FormData | `79.1` |
| ViewBag/ViewData/dropdown | `10.1`, `79.2` |
| Authorize, permission, anti-forgery, XSS | `81–84` |
| Meta, noindex, title, PWA | `85–88` |
| Appsettings, Options | `89–90` |
| Comment và format JS/C#/Razor | `91–93.11` |
| Lỗi kiến trúc/AJAX/data/UI/security/file | `94–100` |
| Tạo module mới từng bước | `115–124` |
| Quy trình AI bắt buộc | `125–131` |
| Snippet JSON/modal/panel/submit/delete/status | `140–146` |
| API/UI/thư viện mới | `147–149` |
| Filter nullable API list | 150 |
| Hiệu năng làm việc và token | `151` |

## Hiệu năng và phản hồi

- Task đơn giản không lập/hiển thị kế hoạch; task lớn chỉ nêu 3–5 bước một lần.
- Không lặp yêu cầu, kế hoạch, commentary, diff hoặc code trong trả lời cuối.
- Tool output giới hạn đúng phần cần đọc; ưu tiên `rg`, diff hẹp và test mục tiêu.
- Không quét toàn repo nếu đã xác định được phạm vi; không mở file không ảnh hưởng trực tiếp.
- Trả lời cuối ngắn: kết quả → nguyên nhân → kiểm chứng → tồn đọng/cảnh báo.
- Không hy sinh độ đúng để giảm token: thiếu bằng chứng phải kiểm tra hoặc nói rõ chưa kiểm tra.

Không chắc: đọc đúng section → xem source cùng loại → tái sử dụng → sửa tối thiểu.


Liệt kê file thay đổi để tôi review code thay đổi từ dòng bnh đến bnh
