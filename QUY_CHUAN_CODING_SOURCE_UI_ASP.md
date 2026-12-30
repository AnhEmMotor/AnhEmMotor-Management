# QUY CHUẨN CODING SOURCE UI ASP.NET CORE MVC

> **Handbook chuẩn hóa cho Developer và AI — ASP.NET Core MVC / Web BFF / Bootstrap 5 / jQuery**
>
> Tài liệu này được chuẩn hóa từ source thực tế `Web_RubberDigitalSystem`, đối chiếu thêm các pattern hữu ích trong `Web_VrgGhg`. Mục tiêu là để một developer mới hoặc một AI mới có thể mở tài liệu này, hiểu đúng kiến trúc, biết nên sửa file nào, biết gọi API ra sao, biết dùng helper/hook nào, và tạo code mới đồng bộ với source mà không tự phát minh kiến trúc khác.

---

## MỤC LỤC

File dài ~3.900 dòng. Tra bảng dưới để biết mục số cần đọc thuộc PHẦN nào, rồi grep heading `# PHẦN <số La Mã>` hoặc `## <số mục>.` để nhảy thẳng — không đọc tuần tự từ đầu.

| PHẦN | Tiêu đề | Mục số |
|---|---|---|
| 0 | Cách đọc tài liệu và thứ tự ưu tiên | `0.1`–`0.3` |
| I | Mã hóa file, tiếng Việt và chống mojibake | `1`–`1.3` |
| II | Kiến trúc source thật | `2`–`4.16` |
| III | Vùng được sửa và vùng nhạy cảm | `5`–`5.4` |
| IV | Routing, DI, Session, Auth và Context | `6`–`10` |
| V | Quy tắc đặt tên | `11`–`16` |
| VI | Cấu trúc file JavaScript | `17`–`19.3` |
| VII | Null, ép kiểu và dữ liệu | `20`–`20.2` |
| VIII | Response envelope và API | `21`–`22` |
| IX | Custom hook: cách dùng chuẩn | `23`–`30` |
| X | `utility_lib.js` — hàm có sẵn phải tìm trước khi viết mới | `31`–`37` |
| XI | CRUD end-to-end chuẩn | `38`–`44.1` |
| XII | Render list, table và DataTable | `45`–`48` |
| XIII | Modal, Panel và Multi-row | `49`–`53` |
| XIV | Datepicker và ngày giờ | `54`–`55` |
| XV | Event binding và DOM | `56`–`58` |
| XVI | Bootstrap 5, CSS và Template | `59`–`62` |
| XVII | Layout và partial CSS/JS | `63`–`68` |
| XVIII | Report/Dashboard là ngoại lệ có chủ đích | `69`–`71` |
| XIX | Thư viện: cách chọn và cách nhúng | `72`–`74` |
| XX | C# Model / Service / Controller chi tiết | `75`–`80` |
| XXI | Permission và bảo mật | `81`–`84` |
| XXII | Meta, SEO, PWA và trang nội bộ | `85`–`88` |
| XXIII | Config, Secret và Environment | `89`–`90` |
| XXIV | Comment và Format | `91`–`93.11` |
| XXV | Lỗi thường gặp và vùng core không được đụng | `94`–`100` |
| XXVI | Quy trình tạo một module mới | `115`–`124` |
| XXVII | Quy trình cho AI khi nhận task | `125`–`130` |
| XXVIII | Checklist ngắn trước commit | `131` |
| XXIX | Quick reference | `140`–`149` |
| XXX | Kết luận kiến trúc | — |

---

## 0. CÁCH ĐỌC TÀI LIỆU VÀ THỨ TỰ ƯU TIÊN

### 0.1. Đây là quy chuẩn thực thi, không phải tài liệu tham khảo chung chung

Mọi code mới hoặc code refactor phải ưu tiên theo thứ tự:

1. **Yêu cầu nghiệp vụ thực tế.**
2. **Pattern đang chạy trong chính project hiện tại.**
3. **Quy chuẩn trong tài liệu này.**
4. Tài liệu của template/thư viện đang được project nhúng.
5. Best practice chung bên ngoài.

Nếu tài liệu này và source thật có khác biệt do source vừa được nâng cấp, **source đang chạy và pattern mới nhất trong cùng project là nguồn sự thật**. Không cố ép source về ví dụ cũ chỉ vì ví dụ có trong handbook.

### 0.2. Quy tắc số 1 khi không chắc phải code thế nào

Trước khi viết mới:

- Mở 1–2 module **cùng loại** đang chạy trong source.
- CRUD đơn giản: ưu tiên đối chiếu `Company`, `Area`, `Notice`, `AccountCompany`.
- Report/dashboard: đối chiếu `Report` và các file con dưới `wwwroot/controllers/digital-system/report/`.
- Form modal: đối chiếu `P_AddOrEdit.cshtml` + `UseGetModal` + `UseSubmit`.
- API/service: đối chiếu `S_Company.cs`, `S_Area.cs` hoặc service cùng domain.
- Shared behavior: tìm trong `wwwroot/core/js/utility_lib.js` và `custom-hook.js` trước khi viết helper mới.

**Không sáng tạo thêm một “style kiến trúc” mới chỉ vì có thể viết đẹp hơn theo lý thuyết.** Mục tiêu của source này là đồng bộ, đọc nhanh, sửa nhanh và truy vết luồng nhanh.

### 0.3. Triết lý coding của source

- Functional, thực dụng, ít tầng trung gian.
- Một hàm nên đại diện cho một bước nghiệp vụ rõ: `Load`, `Render`, `Show`, `Submit`, `Delete`, `UpdateStatus`.
- Không over-engineer.
- Không tạo class/helper/wrapper chỉ để bọc 2–5 dòng đơn giản.
- Không abstract hóa sớm.
- Dùng lại hạ tầng đã có thay vì viết lại.
- Bootstrap 5 trước, CSS custom sau.
- Validate đủ dùng, không guard null cực đoan ở mọi dòng.
- Controller Web là BFF: **không truy vấn DB trực tiếp**.
- Service là nơi gọi API thật qua `ICallBaseApi`.
- UI không tự hiểu mọi lỗi HTTP; dùng helper/hook chung.

---

# PHẦN I — MÃ HÓA FILE, TIẾNG VIỆT VÀ CHỐNG MOJIBAKE

## 1. UTF-8 LÀ BẮT BUỘC

Source có nhiều tiếng Việt trong Razor, JavaScript, C#, CSS comment và resource. Mọi file text phải được đọc/ghi bằng **UTF-8**.

### 1.1. Luật bắt buộc

- Không lưu file bằng ANSI, Windows-1252, VNI hoặc TCVN3.
- Nếu file hiện có UTF-8 BOM thì ưu tiên **giữ nguyên convention của file đó** khi sửa.
- Không dùng các đoạn “encode/decode chữa cháy” có nguy cơ biến tiếng Việt đúng thành sai.
- Khi script tự động sửa file, phải khai báo encoding tường minh.
- Không replace hàng loạt ký tự tiếng Việt bằng regex mơ hồ.
- HTML/Razor phải có `<meta charset="utf-8">` ở layout gốc, không cần lặp ở từng partial.
- CSS tổng có thể khai `@charset "UTF-8";` như `wwwroot/css/layout.css` hiện tại.

Ví dụ khi xử lý file bằng Python:

```python
from pathlib import Path

path = Path("file.cshtml")
text = path.read_text(encoding="utf-8-sig")
path.write_text(text, encoding="utf-8")
```

`utf-8-sig` khi đọc giúp đọc được cả UTF-8 có BOM và không BOM. Khi ghi, chỉ đổi BOM khi có chủ đích; nếu tool đang sửa tại chỗ một file quan trọng thì tốt nhất kiểm tra BOM trước và bảo toàn.

### 1.2. Chuỗi mojibake phải rà sau khi sửa

Sau khi sửa file có tiếng Việt, tìm ít nhất các cụm:

```text
Ã
Â
â€
áº
á»
Æ°
Æ¡
ðŸ
```

Nếu xuất hiện, phải đọc ngữ cảnh. Không tự động xóa vì đôi khi chuỗi có thể nằm trong dữ liệu mẫu/URL, nhưng trong nội dung tiếng Việt bình thường đây thường là dấu hiệu encoding sai.

### 1.3. Không “sửa font” bằng CSS khi lỗi thật là encoding

Nếu thấy `ThÃªm`, `Cáº­p nháº­t`, `Ä‘Äƒng nháº­p` thì đây không phải lỗi font. Không đổi `font-family` để chữa. Phải sửa encoding/chuỗi nguồn.

---

# PHẦN II — KIẾN TRÚC SOURCE THẬT

## 2. MÔ HÌNH TOÀN HỆ THỐNG

### 2.1. Baseline công nghệ của source chính

Tại thời điểm chuẩn hóa, project chính dùng:

```text
ASP.NET Core MVC / Razor
Target framework: net10.0
Area nghiệp vụ chính: DigitalSystem
Frontend: Bootstrap 5 + jQuery + JavaScript global/function-based
Mapping: AutoMapper 13.0.1
JSON bổ sung: Newtonsoft.Json 13.0.4
Web BFF: Controller → Service → ICallBaseApi → API thật
Auth: Cookie + Session + permission attribute
Realtime: SignalR
```

Đây là baseline để AI/dev hiểu source, **không phải lời mời tự nâng version package** trong mọi task. Chỉ nâng framework/library khi task thật sự yêu cầu và đã rà compatibility toàn project.

Source chính vận hành theo mô hình Web BFF:

```text
Browser / Razor / JavaScript
        │
        │ AJAX / Form / Partial
        ▼
ASP.NET Core MVC Web BFF
Controller
        │
        │ gọi IS_* / S_*
        ▼
Service
        │
        │ ICallBaseApi
        ▼
API thật
        │
        ▼
Database / hệ thống nghiệp vụ
```

Ví dụ luồng Company:

```text
company.js
  → /digital-system/Company/GetList
  → CompanyController.GetList()
  → IS_Company.GetListByFullParam(...)
  → S_Company
  → ICallBaseApi.GetResponseDataAsync<List<M_Company>>(...)
  → API thật
  → ResponseData<T>
  → M_JResult
  → JSON về JS
  → RenderCompany()
```

**Không được rút ngắn luồng bằng cách cho Controller truy cập DB trực tiếp hoặc cho JavaScript gọi thẳng API nội bộ nếu source không thiết kế như vậy.**

---

## 3. CÂY THƯ MỤC CHÍNH VÀ TRÁCH NHIỆM

Cấu trúc dưới đây là cấu trúc thực của `Web_RubberDigitalSystem` tại thời điểm chuẩn hóa:

```text
Web_RubberDigitalSystem/
├── Areas/
│   └── DigitalSystem/
│       ├── Controllers/          # Controller nghiệp vụ trong Area
│       ├── Views/                # Razor view/partial theo controller
│       ├── _ViewImports.cshtml
│       └── _ViewStart.cshtml
│
├── Controllers/                  # Controller ngoài Area + BaseController
│   ├── BaseController.cs
│   ├── BaseControllerArea.cs
│   ├── AccountController.cs
│   ├── ErrorController.cs
│   ├── HomeController.cs
│   └── ...
│
├── Services/                     # IS_* + S_* gọi API thật
├── Models/                       # M_* / EM_* chia theo domain
│   ├── Account/
│   ├── Area/
│   ├── Company/
│   ├── Factory/
│   ├── Farm/
│   ├── GHG/
│   ├── Order/
│   └── ...
│
├── ViewModels/                   # VM_* chỉ phục vụ web/view
├── Mapper/                       # AutoMapperProfile.cs
│
├── Libs/
│   ├── Lib/                      # Call API, response envelope, permission, constants...
│   └── ExtensionMethods/         # Claim/session/data annotation/... extension
│
├── Hubs/                         # SignalR hubs
├── Pages/Shared/                 # Layout + shared partial dùng xuyên Area/View
├── Views/                        # View ngoài Area: Account, Error, Home, UserProfile...
│
├── wwwroot/
│   ├── controllers/
│   │   ├── digital-system/       # JS nghiệp vụ Area DigitalSystem
│   │   │   └── report/           # Submodule report lớn
│   │   └── ...                   # JS ngoài Area khi có
│   │
│   ├── core/
│   │   ├── js/                   # JS hạ tầng dùng chung do project quản lý
│   │   ├── lib/                  # Vendor library
│   │   ├── compress/             # Bundle/minified build artifact
│   │   └── ...
│   │
│   ├── css/
│   │   ├── layout.css            # theme/shared app style
│   │   └── pages/                # CSS theo màn/module
│   ├── assets/                   # asset/template/vendor phụ trợ
│   └── images/
│
├── Program.cs                    # DI, auth, middleware, route, hub
├── appsettings.json
├── appsettings.Development.json
└── appsettings.Production.json
```

---

## 3.1. `Libs/` — GOM HAY GIỮ NGUYÊN CẤU TRÚC ĐỀU HỢP LỆ

`Libs/` là khu vực cho phép project chọn một trong hai cách tổ chức. **Không bắt buộc phải refactor sang cấu trúc mới nếu source hiện tại đang giữ cấu trúc cũ, và cũng không cấm project gom lại nếu team đã quyết định làm vậy từ trước.** AI/dev khi mở source phải nhận diện project đang theo hướng nào rồi bám đúng hướng đó cho toàn bộ task; **không trộn cả hai kiểu trong cùng một project, và không tự chuyển từ kiểu này sang kiểu kia giữa một task feature bình thường.**

### 3.1.1. Cấu trúc A — giữ nguyên (không gom), như source hiện tại

```text
Libs/
├── Lib/                      # CallBaseApi, Base_CallApi, ResponseData, permission, constants...
└── ExtensionMethods/         # Claim/session/data annotation/... extension
```

### 3.1.2. Cấu trúc B — gom (nếu project chủ đích tập trung hạ tầng lõi vào một cụm `Core`)

```text
Libs/
└── Core/
    ├── Api/                  # CallBaseApi, Base_CallApi, ResponseData
    ├── Security/              # permission/constants/security
    └── Extensions/            # Claim/session/data annotation/... extension
```

Cả hai cấu trúc trên đều là pattern hợp lệ của handbook này, **không có bên nào "chuẩn hơn" bên nào**. Nếu source đang là Cấu trúc A, không tự refactor sang Cấu trúc B chỉ vì đang sửa một feature; nếu source đã là Cấu trúc B, không tách ngược lại A. Việc gom hay không gom là quyết định kiến trúc riêng của project, phải rà ảnh hưởng toàn source trước khi đổi, không lẫn vào một patch feature nhỏ.

---

## 4. GIẢI THÍCH TỪNG KHU VỰC

### 4.1. `Areas/DigitalSystem/Controllers/`

Đây là tầng BFF cho nghiệp vụ trong DigitalSystem. Hiện source có các controller như:

```text
AccountCompanyController
AccountController
AdminController
AreaController
CommonController
CommunicationArticleController
CompanyAreaController
CompanyController
ContactController
GroupPermitController
NoticeController
ProfileController
ReportController
StatisticsController
TaskAssignmentController
```

Controller chịu trách nhiệm:

- nhận request từ browser;
- lấy claim/context cần thiết;
- validate model/form ở mức web;
- gọi service;
- map model khi thật sự cần;
- trả `View`, `PartialView` hoặc JSON envelope.

Controller **không** chịu trách nhiệm:

- tự xây HttpClient cho từng feature;
- tự gọi DB;
- nhét business query phức tạp đáng lẽ thuộc API;
- lặp lại logic lỗi HTTP đã có ở `CallBaseApi`;
- viết helper dùng chung UI.

### 4.2. `Areas/DigitalSystem/Views/{Module}/`

Mỗi module thường gồm:

```text
Index.cshtml
P_AddOrEdit.cshtml
P_Detail.cshtml        # nếu có
P_CreateList.cshtml    # nếu có luồng panel/nhiều dòng
...
```

`Index.cshtml` chứa khung trang. Partial chứa UI được nạp động vào modal/panel.

Không nhét JavaScript nghiệp vụ dài vào Razor nếu đã có JS controller của màn. Script ngắn phụ thuộc trực tiếp DOM của partial có thể tồn tại, nhưng ưu tiên đưa logic nghiệp vụ vào JS controller để truy vết dễ hơn.

### 4.3. `Controllers/`

Đây là controller ngoài Area và base controller.

Hai file cực quan trọng:

- `BaseController.cs`
- `BaseControllerArea.cs`

Các base controller đã cung cấp sẵn access token, account/company context, memory cache và các dependency chung. **Không tạo BaseController thứ hai chỉ để lấy lại cùng claim.**

### 4.4. `Services/`

Mỗi service thông thường đi theo cặp:

```csharp
public interface IS_Company { ... }
public class S_Company : IS_Company { ... }
```

Interface và implementation đặt trong cùng file khi module hiện tại theo pattern này.

Service là lớp duy nhất của feature web biết endpoint API thật, ví dụ:

```text
Company/GetListByFullParam
Company/GetById
Company/CreateUpdate
Company/UpdateStatus
```

### 4.5. `Models/`

Model chia theo domain nghiệp vụ, không gom toàn bộ vào một `Common` khổng lồ.

Quy ước:

- `M_Entity`: model dữ liệu/API.
- `EM_Entity`: model edit/form có field phù hợp form và DataAnnotation khi cần.
- `VM_*`: không đặt lẫn vào domain model nếu nó chỉ phục vụ view; đưa vào `ViewModels/`.

### 4.6. `ViewModels/`

Dùng cho dữ liệu phục vụ layout/view, ví dụ account info, breadcrumb hoặc composite view data.

Không dùng `VM_` để thay cho `M_` ở mọi tầng. Chỉ tạo VM khi view thật sự cần một shape riêng.

### 4.7. `Mapper/AutoMapperProfile.cs`

Chứa map giữa các model cần map, ví dụ:

```csharp
CreateMap<EM_Company, M_Company>().ReverseMap();
```

Được phép **thêm map mới** nếu có cặp model mới. Không sửa/xóa map cũ nếu chưa rà nơi dùng.

### 4.8. `Libs/Lib/`

Đây là hạ tầng lõi, ví dụ:

- `CallBaseApi.cs`
- `Base_CallApi.cs`
- `ResponseData.cs`
- permission/constants/security/helper nền

Đây không phải folder feature. Feature mới **không được** ném class nghiệp vụ vào đây.

### 4.9. `Libs/ExtensionMethods/`

Source hiện có extension claim/session/data annotation. Đặc biệt `ClaimsPrincipalExtensionMethod.ToAccountInfo()` đang được dùng thật.

Khi cần thông tin user:

- ưu tiên property có sẵn trên BaseController;
- hoặc `User.ToAccountInfo()` khi cần object account info;
- không tự parse toàn bộ claim lặp lại ở mỗi controller.

### 4.10. `Pages/Shared/`

Đây là shared UI thật của project, gồm:

```text
_LayoutMaster.cshtml
_LayoutExternalSignIn.cshtml
_P_Styles.cshtml
_P_Scripts.cshtml
_P_StylesPartial.cshtml
_P_ScriptsPartial.cshtml
_P_ValidationScripts.cshtml
_P_ModalMain.cshtml
_P_ClientContext.cshtml
P_Header.cshtml
P_Navigation.cshtml
_P_Footer.cshtml
...
```

`Program.cs` đã bổ sung Razor view location để Area/View có thể tìm partial trong `/Pages/Shared/`.

### 4.11. `wwwroot/controllers/digital-system/`

Đây là JavaScript nghiệp vụ của Area.

Ví dụ:

```text
company.js
area.js
account.js
notice.js
contact.js
profile.js
...
report/
    report.js
    factory.js
    factory-quasa.js
    order.js
    order-export.js
    rb-farm-group.js
    monthly-summary.js
    map.js
    ghg.js
```

File business JS không được đặt vào `core/js` chỉ để “trông reusable”.

### 4.12. `wwwroot/core/js/`

Đây là hạ tầng JS dùng chung do project quản lý, hiện có:

```text
utility_lib.js
custom-hook.js
bundle-hubs.js
bundle-widgets.js
clock.js
device_hub.js
pwa-service.js
sw.js
system_news.js
system_notice.js
user_statistics_hub.js
```

Chỉ đưa code mới vào đây nếu nó thực sự cross-screen/cross-module.

### 4.12.1. Gom module hay giữ file rời — đều hợp lệ, nhưng vẫn phải qua `compress`

Giống nguyên tắc ở mục 3.1 cho `Libs/`, khu vực `wwwroot/core/js/` cũng cho phép hai cách tổ chức và **không bắt buộc refactor** nếu source hiện tại đang giữ file rời.

**Cấu trúc A — giữ file rời như hiện tại:**

```text
wwwroot/core/js/
├── utility_lib.js
├── custom-hook.js
├── bundle-hubs.js
├── bundle-widgets.js
├── clock.js
├── device_hub.js
├── pwa-service.js
├── sw.js
├── system_news.js
├── system_notice.js
└── user_statistics_hub.js
```

**Cấu trúc B — gom theo nhóm chức năng nếu project chủ đích chọn hướng này:**

```text
wwwroot/core/js/
├── utility/
│   └── utility_lib.js
├── hook/
│   └── custom-hook.js
├── realtime/
│   ├── bundle-hubs.js
│   ├── device_hub.js
│   └── user_statistics_hub.js
└── system/
    ├── bundle-widgets.js
    ├── clock.js
    ├── pwa-service.js
    ├── sw.js
    ├── system_news.js
    └── system_notice.js
```

**Dù chọn A hay B, artifact chạy thật trên trình duyệt vẫn phải đi qua bước build/minify tại `wwwroot/core/compress/` (mục 4.14).** Gom hay không gom source JS không thay đổi nguyên tắc "không sửa tay file trong `core/compress/`" — mọi thay đổi phải sửa ở source (A hoặc B), build lại artifact, rồi kiểm tra toàn site trước khi coi là xong.

### 4.13. `wwwroot/core/lib/`

Vendor library. Hiện source có nhiều thư viện như:

```text
bootstrap
bootstrap-icons
jquery
jquery-validation
jquery-validation-unobtrusive
sweetalert2
izi-toast
ladda
select2
bootstrap-maxlength
moment
apexcharts
leaflet
maplibre-gl
datatable
ckeditor
flatpickr
fullcalendar
html2pdf
sheetjs
signalr
...
```

**Cấm sửa trực tiếp vendor** để chữa một màn hình.

### 4.14. `wwwroot/core/compress/`

Bundle/minified artifact. Không sửa tay.

Nếu cần thay thư viện nguồn/bundle:

1. xác định source thực;
2. sửa source hoặc quy trình bundle;
3. build lại artifact;
4. kiểm tra toàn site.

### 4.15. `wwwroot/css/layout.css`

CSS nền của project: theme variables, app layout và reusable classes.

Không đẩy toàn bộ CSS riêng một màn vào file này. Chỉ thêm khi style thực sự dùng chung.

### 4.16. `wwwroot/css/pages/`

CSS riêng của màn/module. Report lớn còn chia nhỏ:

```text
pages/report.css
pages/report/factory.css
pages/report/map.css
pages/report/rb-farm-group.css
...
```

---

# PHẦN III — VÙNG ĐƯỢC SỬA VÀ VÙNG NHẠY CẢM

## 5. PHÂN CẤP QUYỀN SỬA FILE

### 5.1. Vùng feature — sửa bình thường theo nghiệp vụ

- `Areas/DigitalSystem/Controllers/{Module}Controller.cs`
- `Areas/DigitalSystem/Views/{Module}/**`
- `Services/S_{Module}.cs`
- `Models/{Domain}/**`
- `ViewModels/**`
- `wwwroot/controllers/digital-system/**`
- `wwwroot/css/pages/**`

### 5.2. Vùng shared — được sửa nhưng phải rà ảnh hưởng

- `Pages/Shared/**`
- `wwwroot/css/layout.css`
- `wwwroot/core/js/utility_lib.js`
- `wwwroot/core/js/custom-hook.js`
- `Mapper/AutoMapperProfile.cs`
- `Program.cs`

Trước khi sửa phải tìm reference toàn source. Sau sửa phải test nhiều màn, không chỉ màn đang làm.

### 5.3. Vùng hạ tầng lõi — chỉ sửa khi yêu cầu thật sự thuộc hạ tầng

- `Libs/Lib/CallBaseApi.cs`
- `Libs/Lib/Base_CallApi.cs`
- `Libs/Lib/ResponseData.cs`
- permission/auth/security core
- BaseController
- middleware/session/auth pipeline

Feature cần API mới thì **thêm method vào `S_*`**, không sửa `CallBaseApi` chỉ để đáp ứng endpoint mới.

### 5.4. Vùng vendor/build — không sửa trực tiếp

- `wwwroot/core/lib/**`
- `wwwroot/core/compress/**`
- template compiled vendor files trong `assets/**`
- file `.min.js`, `.min.css` của bên thứ ba

---

# PHẦN IV — ROUTING, DI, SESSION, AUTH VÀ CONTEXT

## 6. AREA VÀ URL CHUẨN

Area thật của source chính là:

```text
DigitalSystem
```

URL trang và AJAX nằm dưới prefix:

```text
/digital-system/...
```

Ví dụ:

```text
Controller: Areas/DigitalSystem/Controllers/CompanyController.cs
View:       Areas/DigitalSystem/Views/Company/Index.cshtml
JS:         wwwroot/controllers/digital-system/company.js
Page URL:   /digital-system/company
AJAX:       /digital-system/Company/GetList
```

Không lấy `/Admin/...` từ project khác rồi dán vào source này.

## 7. ROUTE TRONG `Program.cs`

Source khai route tường minh cho các màn chính và có fallback Area:

```csharp
app.MapAreaControllerRoute(
    name: "...",
    areaName: "DigitalSystem",
    pattern: "digital-system/...",
    defaults: new { controller = "...", action = "Index" });
```

Fallback bắt action con:

```text
digital-system/{controller=Report}/{action=Index}/{id?}
```

Khi tạo một trang mới:

- nếu trang cần URL đẹp/stable: thêm explicit route đồng bộ với các màn hiện có;
- action AJAX có thể đi qua fallback;
- không tạo một route style hoàn toàn khác nếu không có yêu cầu.

## 8. DI SERVICE — KHÔNG ĐĂNG KÝ TỪNG `S_*` BẰNG TAY

`Program.cs` hiện có `AddProjectServices()` tự quét assembly:

```text
S_Xxx  ↔  IS_Xxx
```

và đăng ký `Scoped` bằng `TryAddScoped`.

Do đó service feature mới chỉ cần đúng convention:

```csharp
public interface IS_Product { ... }
public class S_Product : IS_Product { ... }
```

Không thêm:

```csharp
builder.Services.AddScoped<IS_Product, S_Product>();
```

trừ khi source thay đổi hoặc có lý do lifetime đặc biệt.

Các service hạ tầng hoặc singleton đặc biệt vẫn đăng ký tay, ví dụ tracker realtime.

## 9. AUTH, SESSION VÀ CLAIM

Source dùng Cookie Authentication:

```text
Cookie name: Auth
Login:       /account/sign-in
Logout:      /account/signout
403:         /error/403
```

Session idle hiện được cấu hình 30 phút.

AJAX khi hết đăng nhập được trả `401` thật thay vì âm thầm follow 302 sang HTML login; JS/helper chung phải xử lý theo contract này.

Middleware order có chủ đích:

```text
UseRouting
UseCookiePolicy
UseAuthentication
UseSession
UseAuthorization
```

`UseSession()` phải đứng trước authorization vì permission layer đọc session.

## 10. BASE CONTROLLER VÀ CONTEXT CÓ SẴN

`BaseControllerArea` đã có các property dạng:

```csharp
_accessToken
_accessTokenEudr
_accessTokenGHG
_accountId
_companyId
CurrentCompanyId
CurrentSurveyBatchId
_accountId
```

và cache helper:

```csharp
CacheDataAsync(...)
```

Ngoài ra source có:

```csharp
User.ToAccountInfo()
```

**Quy tắc:** trước khi tự viết code đọc claim, mở `BaseControllerArea.cs` và `ClaimsPrincipalExtensionMethod.cs`. Nếu đã có property/helper thì dùng lại.

---


### 10.1. CLAIM, VIEWDATA VÀ DROPDOWN DÙNG CHUNG TRONG BASE

Claim dùng xuyên nhiều controller phải có constant và property đọc tập trung trong `BaseController`. Controller/View không lặp lại `User.Claims.FirstOrDefault(...)` cho cùng một claim đã có property hoặc constant.

Thông tin hồ sơ dùng ở layout sau đăng nhập (ví dụ tên hiển thị, avatar) phải có đủ vòng đời: API login trả field → model login UI nhận field → tạo cookie claim bằng constant trong `BaseController` → layout đọc claim. Khi người dùng cập nhật hồ sơ, Controller phải lấy dữ liệu account mà API vừa trả về, thay claim liên quan và gọi lại `SignInAsync` với `AuthenticationProperties` hiện tại để giữ nguyên tính persistent/thời hạn cookie; không chỉ đổi DOM bằng JavaScript. Avatar layout phải đi qua endpoint ảnh hiện có và có fallback ảnh mặc định; callback upload/lưu cần cache-busting nếu backend ghi đè cùng một đường dẫn.

Base chỉ chứa context và primitive thật sự dùng chung nhiều module, ví dụ:

```csharp
protected void SetDropDown(
    string viewDataKey,
    IEnumerable<VM_SelectDropDown> data,
    object selectedId = null);

protected void SetMultiSelectDropDown(
    string viewDataKey,
    IEnumerable<VM_SelectDropDown> data,
    IEnumerable<string> selectedIdList);
```

Hai helper chuẩn hóa `VM_SelectDropDown.Id/Name`, selected ID thành chuỗi và ghi vào `ViewData`; Razor vẫn có thể đọc bằng `ViewBag.{Key}` hoặc `ViewData["Key"]`.

Không đưa các phần sau vào Base:

- lời gọi `IS_*` chỉ phục vụ một domain;
- service-locator để Base tự lấy hàng loạt Service nghiệp vụ;
- dữ liệu dropdown cụ thể như Account, Department, Project;
- permission hoặc scope dữ liệu suy diễn từ giá trị client truyền lên;
- helper chỉ bọc một phép gán dùng một lần.

Base cung cấp primitive; Controller module vẫn gọi Service thật, map dữ liệu và quyết định key/selected value.
---

# PHẦN V — QUY TẮC ĐẶT TÊN

## 11. FILE VÀ FOLDER

| Thành phần | Quy tắc |
|---|---|
| Area/Controller/View/Model domain | `PascalCase` |
| Controller C# | `{Module}Controller.cs` |
| Service | `S_{Module}.cs` |
| Interface service | `IS_{Module}` |
| Data model | `M_{Entity}` |
| Edit/form model | `EM_{Entity}` |
| View model | `VM_{Purpose}` |
| View chính | `Index.cshtml` |
| Partial nghiệp vụ | `P_{Purpose}.cshtml` |
| Shared partial | `_P_{Purpose}.cshtml` hoặc tên đang có |
| JS màn | `kebab-case.js` hoặc tên đang được module hiện tại dùng |
| CSS màn | bám tên module/page hiện có |

Không tạo file kiểu:

```text
helper-new.js
common2.js
company-final.js
company-v2.js
utils-temp.js
```

chỉ để né sửa file đúng trách nhiệm.

---

## 12. JAVASCRIPT — HÀM

Hàm nghiệp vụ cấp file dùng **PascalCase**:

```javascript
LoadData()
RenderData()
ShowAddOrEdit()
InitSubmitAddOrEditForm()
DeleteData()
UpdateStatus()
```

Nếu file chỉ phục vụ một module, không cần lặp module trong mọi tên hàm:

```javascript
// Tốt trong file product.js
LoadData();
RenderData();
ShowAddOrEdit();
```

Nhưng source hiện có các module cũ đặt rõ module như `LoadCompany`, `RenderCompany`. Khi sửa file cũ, ưu tiên **đồng bộ file hiện tại**, không rename hàng loạt chỉ để thỏa một style mới.

Hàm bool nên có tên tự nói nghĩa:

```javascript
Is...
Has...
Can...
Check...
```

---

## 13. JAVASCRIPT — BIẾN

### 13.1. State list

```javascript
let _listCompany = [];
let _listArea = [];
let _listFarm = [];
```

`_list{Tên số ít}` giúp nhìn tên là biết đây là state list.

Tránh:

```javascript
let data = [];
let listData = [];
let companies = [];
```

nếu đây là state cấp file và toàn source đang dùng `_list...`.

### 13.2. State id

```javascript
let _currentId = 0;
let companyId = 0;
let farmId = 0;
```

Khóa/id phải có hậu tố `Id`.

### 13.3. Object đơn

Object lồng/join hoặc callback item nên đặt tên rõ:

```javascript
companyObj
farmObj
productObj
itemObj
```

Không dùng tên số nhiều cho một phần tử đơn.

### 13.4. Count/total

```javascript
itemCount
totalWeight
totalAmount
approvedCount
```

### 13.5. Boolean

```javascript
isActive
isLoading
hasError
canEdit
```

Chỉ tạo bool state khi có ý nghĩa thật. Không tạo flag để mô phỏng trạng thái mà AJAX/plugin đã tự quản lý.

### 13.6. jQuery element

Biến jQuery dùng `$`:

```javascript
let $formElm = $(this);
let $gridElm = $('#grid_company');
let $chartElm = $('#div_chart');
```

Nếu DOM chỉ dùng đúng một lần, viết selector trực tiếp; không cache mọi element theo thói quen.

### 13.7. `const`, `let`, `var`

- `const`: giá trị không gán lại.
- `let`: cần gán lại/state.
- `var`: source vẫn có và không bị cấm tuyệt đối; chỉ nên dùng cục bộ khi phạm vi rõ.
- Hạn chế `var` ở cấp file/global vì function scope + hoisting dễ gây đè state.

---

## 14. JAVASCRIPT — ENUM, CONST, LOOKUP

Enum JS:

```javascript
const EN_ORDER_STATUS = Object.freeze({
    new: 1,
    approved: 2,
    cancelled: -1
});
```

Const dùng chung nhiều nơi:

```javascript
const REPORT_ACTIVE_TAB_KEY = 'report_active_tab';
```

Const chỉ phục vụ một hàm lớn có thể đặt ngay trước hàm đó thay vì dồn đầu file.

Không tạo một object “state/config” 20 key chỉ để gom mọi thứ lại cho có vẻ kiến trúc.

Một biến trạng thái/branching chỉ nhận vài giá trị chuỗi cố định (dùng để so sánh `if/else`, set qua `<select>`...) và được so sánh từ 2 nơi trở lên trong file → phải khai báo enum `EN_{TÊN}` + `Object.freeze` ngay đầu cụm đang dùng, không rải string literal (`"water"`, `"impurity"`...) trực tiếp trong các nhánh `if`:

```javascript
const EN_REPORT_METRIC = Object.freeze({
    WATER: 'water',
    IMPURITY: 'impurity',
    TOTAL: 'total'
});

let _reportMetric = EN_REPORT_METRIC.TOTAL;

if (metric === EN_REPORT_METRIC.WATER) { ... }
```

---

## 15. HTML `id` VÀ `class`

ID ưu tiên theo công thức:

```text
{loại}_{chức_năng}
```

Ví dụ:

```html
<button id="btn_add_company"></button>
<input id="input_keyword" />
<select id="select_company"></select>
<form id="form_data"></form>
<table id="table_main"></table>
<tbody id="grid_company"></tbody>
<div id="div_report"></div>
<div id="div_body_modal_main"></div>
<textarea id="txt_remark"></textarea>
```

Prefix thường dùng:

| Prefix | Ý nghĩa |
|---|---|
| `btn_` | button |
| `input_` | input |
| `select_` | select/select2 |
| `form_` | form |
| `table_` | table |
| `grid_` | vùng render list/table body |
| `div_` | block/panel/chart/KPI |
| `txt_` | textarea |
| `modal_` | modal |
| `card_` | card khi thật sự cần ID |

Class mô tả vai trò/UI state, không đặt cảm tính kiểu `.nice-box`, `.beautiful-card`.

Hai class luồng panel chuẩn:

```text
.first_view
.second_view
```

---

## 16. C# NAMING

- Class/method/property: PascalCase.
- Local variable/parameter: camelCase.
- Interface service: `IS_`.
- Service: `S_`.
- Data model: `M_`.
- Edit model: `EM_`.
- View model: `VM_`.
- Controller: `{Module}Controller`.
- Async method kết thúc `Async` nếu method public/service đang theo convention đó; nếu source service hiện tại chưa dùng suffix ở một nhóm method thì ưu tiên nhất quán module thay vì rename hàng loạt.

Property C# giữ PascalCase:

```csharp
public int CompanyId { get; set; }
public string Name { get; set; }
```

Không hạ thành `companyId` trong C# để “giống JSON”. Serializer có thể xuất camelCase cho JS.

---

# PHẦN VI — CẤU TRÚC FILE JAVASCRIPT

## 17. THỨ TỰ ĐỌC MỘT FILE JS NGHIỆP VỤ

Với màn CRUD vừa/nhỏ, ưu tiên:

```javascript
// 1. state/const dùng chung
let _currentId = 0;
let _listCompany = [];

// 2. điểm khởi động
$(document).ready(function () {
    LoadCompany();
});

// 3. load/read
function LoadCompany() { ... }

// 4. render
function RenderCompany() { ... }

// 5. show partial/modal/panel
function ShowCompanyAddOrEdit(elm, id) { ... }

// 6. init/bind submit
function InitSubmitAddOrEditForm() { ... }

// 7. delete/update status/action
function DeleteCompany(id) { ... }
```

`$(document).ready(...)` đặt gần đầu file để người đọc nhìn ngay biết entry flow.

## 18. FILE LỚN CHIA THEO CỤM NGHIỆP VỤ

Nếu file report/module lớn, dùng banner nhẹ:

```javascript
//===== Tổng quan =====//

//===== Nguồn dữ liệu =====//

//===== Biểu đồ =====//

//===== Xuất báo cáo =====//
```

State chỉ dùng trong một cụm đặt gần cụm đó. State dùng chung nhiều cụm mới giữ đầu file.

Không biến file thành 50 helper rời chỉ vì file dài.

**Mỗi cụm nghiệp vụ ưu tiên đúng 1 hàm `Render.../Build...` gom chung**, kể cả khi cụm đó render nhiều khối HTML khác nhau (nhiều thẻ KPI, nhiều bảng, nhiều biểu đồ) — không tách riêng 1 hàm cho từng khối HTML chỉ vì lý do "1 hàm nên làm 1 việc". Chỉ tách hàm con khi có nghiệp vụ THỰC SỰ khác nhau (VD: bước tính dữ liệu (`Build...`) khác bước render UI (`Render...`), hoặc 2 khối cần logic tính toán độc lập nhau) — không tách chỉ vì hàm dài hay để khớp máy móc với cấu trúc HTML bên dưới. Khi tách, hàm con chỉ giữ lại nếu dùng ở ≥ 2 nơi khác nhau thật sự; nếu chỉ 1 nơi gọi thì viết thẳng (inline) vào hàm cha.

---

## 19. CẤU TRÚC MỘT HÀM

Ưu tiên luồng:

```text
lấy input/context
→ chuẩn hóa kiểu dữ liệu
→ validate nhẹ
→ early return nếu sai
→ gọi hook/API
→ xử lý kết quả
→ cập nhật UI
```

Ví dụ:

```javascript
function SearchData() {
    const keyword = $('#input_keyword').val()?.trim() ?? '';
    const companyId = Number($('#select_company').val()) || 0;

    if (!companyId) {
        ShowToastNoti('warning', '', 'Vui lòng chọn công ty.');
        return false;
    }

    UseGetData({
        urlApi: '/digital-system/Example/GetList',
        paramObj: { companyId, keyword }
    }, function (res) {
        _listExample = res.data ?? [];
        RenderData();
    });
}
```

### 19.1. Early return

Tốt:

```javascript
if (!companyId) return false;
if (!_listCompany.length) {
    RenderEmpty();
    return;
}
```

Tránh lồng 5–6 tầng `if`.

### 19.2. Helper cục bộ

Nếu logic chỉ dùng đúng một hàm cha và đủ lớn để cần tên:

```javascript
function RenderData() {
    let GetStatusText = function (status) {
        return Number(status) === 1 ? 'Hoạt động' : 'Khóa';
    };

    // ...
}
```

Không nâng mọi phép tính 2 dòng thành function cấp file.

### 19.3. Callback array methods

Khi refactor nghiệp vụ, ưu tiên code đơn giản để bảo trì:

- Dùng `$.each` cho vòng lặp có nhiều bước: chuẩn hóa, kiểm tra, gom dữ liệu hoặc dựng nội dung. `map/find/filter/some` một biểu thức ngắn vẫn được dùng khi mục đích rõ ràng.
- Không nối nhiều tầng `map/filter/reduce`, spread và toán tử ba ngôi để xử lý nghiệp vụ trong một expression. Tách danh sách đầu vào, biến kết quả và vòng lặp thành các bước có tên rõ nghĩa.
- Chia khối theo chức năng: lấy dữ liệu → kiểm tra → gom/chuẩn hóa → render → cập nhật UI. Dùng một dòng trống giữa các khối; comment ngắn khi mục đích chưa rõ từ code.
- Kiểm tra rỗng hoặc không hợp lệ bằng biến `is...`/`has...`/`can...` rồi `if` và `return`; trong `$.each`, `return;` chỉ bỏ qua phần tử hiện tại, `return false;` mới dừng vòng lặp. Không return trước bước xóa dữ liệu cũ hoặc đóng loading cần thiết.
- Khi dựng nhãn có field tùy chọn, thêm từng field bằng `if` rõ ràng; không dùng mảng ternary rồi `filter(Boolean)` để che mất luồng xử lý. Giữ giá trị `0` khi contract coi đó là dữ liệu hợp lệ.
- Không tách mỗi thao tác nhỏ thành helper; chỉ tách khối có nhiệm vụ riêng, đủ lớn hoặc được dùng lại. Giữ nguyên contract, thứ tự, bản ghi trùng và dữ liệu của từng giai đoạn khi refactor.
- Trước và sau khi ghi file, đọc UTF-8 rõ ràng, giữ BOM/newline hiện có và kiểm tra tiếng Việt cùng diff. Nếu terminal hiển thị sai, xác minh byte/source trước; không ghi ngược chuỗi mojibake từ terminal vào file.

Callback có block nên xuống dòng:

```javascript
_listCompany = list.filter(function (companyObj) {
    return Number(companyObj?.status) === 1;
});
```

Arrow một biểu thức ngắn được phép:

```javascript
const listId = _listCompany.map(x => x.id);
```

Không dùng object như dictionary để gom dữ liệu rồi đọc/ghi bằng cú pháp động `obj[key]`. Ưu tiên danh sách object có field định danh rõ ràng và xử lý bằng `find`/`some`/`filter`; truy cập `array[index]` theo chỉ số mảng vẫn hợp lệ.

---

# PHẦN VII — NULL, ÉP KIỂU VÀ DỮ LIỆU

## 20. NULL CHECK THỰC DỤNG

Pattern ưu tiên:

```javascript
const id = Number(itemObj?.id) || 0;
const name = itemObj?.name ?? '';
const list = res.data ?? [];
const isActive = !!itemObj?.isActive;
const remark = $('#txt_remark').val()?.trim() ?? '';
```

Không viết:

```javascript
if (itemObj !== null && itemObj !== undefined && itemObj.id !== null && itemObj.id !== undefined) {
    ...
}
```

khi optional chaining/fallback đã đủ.

### 20.1. Phân biệt `||` và `??`

- `??` dùng khi chỉ muốn fallback cho `null/undefined`.
- `||` dùng khi `0`, `''`, `false` cũng được xem là fallback theo nghiệp vụ.

Ví dụ số id:

```javascript
Number(value) || 0
```

Ví dụ chuỗi có thể hợp lệ là `''`:

```javascript
value ?? ''
```

### 20.2. Quy chuẩn `int`, `int?` và giá trị mặc định

Không dùng `0`, `-1`, `null` thay thế lẫn nhau theo thói quen. Mỗi giá trị chỉ hợp lệ khi đúng **ý nghĩa contract** của field/endpoint.

#### Trường hợp 1 — ID tạo mới / chưa chọn: dùng `0`

Đây là pattern phù hợp cho các ID mà source quy ước `0 = chưa có / thêm mới`:

```csharp
public async Task<IActionResult> P_AddOrEdit(int id = 0)
{
    if (id > 0)
    {
        // load dữ liệu sửa
    }

    // id = 0 → thêm mới
}
```

JavaScript:

```javascript
const id = Number(value) || 0;
```

Dùng `0` khi **0 không phải một ID nghiệp vụ hợp lệ**.

#### Trường hợp 2 — Filter có sentinel “tất cả”: chỉ dùng `-1` nếu API quy định

Ví dụ API hiện tại quy ước `-1 = lấy mọi trạng thái`:

```csharp
public async Task<JsonResult> GetList(int status = -1)
{
    var res = await _s_Company.GetListByFullParam(_accessToken, status);
    return Json(new M_JResult(res));
}
```

Service:

```csharp
public async Task<ResponseData<List<M_Company>>> GetListByFullParam(string accessToken, int status = -1)
{
    var dictPars = new Dictionary<string, dynamic>
    {
        { "status", status }
    };

    return await _callApi.GetResponseDataAsync<List<M_Company>>(
        "Company/GetListByFullParam",
        dictPars,
        accessToken);
}
```

**Không tự suy ra `-1 = tất cả` cho endpoint khác.** Phải xem service/API cùng domain.

#### Trường hợp 3 — Parameter bắt buộc: không khai default

Nếu thiếu giá trị là sai nghiệp vụ, để parameter bắt buộc:

```csharp
public async Task<JsonResult> GetByCompany(int companyId)
```

Không viết:

```csharp
public async Task<JsonResult> GetByCompany(int companyId = 0)
```

chỉ để tránh validate.

#### Trường hợp 4 — “Không truyền” khác với `0`: dùng `int?`

Khi API phân biệt **không lọc** với `0`, dùng nullable:

```csharp
public async Task<JsonResult> GetList(int? departmentId = null)
```

Service:

```csharp
public async Task<ResponseData<List<M_Item>>> GetList(string accessToken, int? departmentId = null)
{
    var dictPars = new Dictionary<string, dynamic>
    {
        { "departmentId", departmentId }
    };

    return await _callApi.GetResponseDataAsync<List<M_Item>>(
        "Item/GetList",
        dictPars,
        accessToken);
}
```

Nếu API yêu cầu **bỏ hẳn parameter khi null**, build dictionary theo đúng contract của sibling service; không tự ép `null → 0`.

#### Trường hợp 5 — Paging có default nghiệp vụ rõ

Được dùng:

```csharp
int page = 1
int record = 1000
```

khi đây đúng là default đang được API/source sử dụng.

#### Quy tắc truyền default xuyên các tầng

```text
JS → Controller → Service → API
```

- JS chỉ normalize `Number(x) || 0` khi `0` có nghĩa rõ.
- Controller khai default khi query/route **được phép bỏ parameter**.
- Service khai default theo contract API nếu method đó có thể được gọi từ nhiều controller.
- Nếu cả Controller và Service cùng có default, giá trị phải **đồng nhất cùng một nghĩa**.
- Không để Controller `status = 0` nhưng Service `status = -1`.
- Không chuyển `int?` thành `int` chỉ để code ngắn hơn nếu làm mất nghĩa “không truyền”.
- Default là một phần của contract; đổi default phải rà tất cả nơi gọi.

---

# PHẦN VIII — RESPONSE ENVELOPE VÀ API

## 21. ENVELOPE CHUẨN

`ResponseData<T>` của source có các field:

```text
result
time
isListData
dataDescription
data
data2nd
error
```

`M_JResult` trả ra UI chủ yếu:

```json
{
  "result": 1,
  "data": {},
  "data2nd": null,
  "error": {
    "code": 200,
    "message": ""
  }
}
```

Trong source hiện tại:

- `result === 1`: success.
- `result === 0`: failure/warning/business response tùy API.
- `result === -1`: BFF có thể dùng cho lỗi nguồn/null/fatal.

**Không hardcode cách hiểu khác nếu endpoint thực tế có contract riêng.** Luôn đi qua helper/hook hiện tại.

---

## 22. SERVICE GỌI API THẬT

`ICallBaseApi` hỗ trợ các method chính:

```csharp
GetResponseDataAsync<T>(...)
PostResponseDataAsync<T>(...)
PutResponseDataAsync<T>(...)
DeleteResponseDataAsync<T>(...)
```

và overload FormData/FormUrlEncoded khi cần.

Service list chuẩn:

```csharp
public Task<ResponseData<List<M_Company>>> GetListByFullParam(string accessToken, int status = -1)
{
    Dictionary<string, dynamic> dictPars = new()
    {
        { "status", status }
    };

    return _callApi.GetResponseDataAsync<List<M_Company>>("Company/GetListByFullParam", dictPars, accessToken);
}
```

Service gửi body model chuẩn:

```csharp
public Task<ResponseData<M_Company>> Create(string accessToken, EM_Company model)
{
    Dictionary<string, dynamic> dictPars = new()
    {
        { "Id", model.Id },
        { "Code", model.Code },
        { "Name", model.Name }
    };

    return _callApi.PostResponseDataAsync<M_Company>("Company/Create", dictPars, accessToken);
}
```

Service upload `multipart/form-data` chuẩn:

```csharp
public Task<ResponseData<M_Image>> UploadImage(string accessToken, IFormFile imageFile, string refId, string createdBy)
{
    MultipartFormDataContent formData = new();
    formData.Add(new StringContent(refId ?? string.Empty), "RefId");
    formData.Add(new StringContent(createdBy ?? string.Empty), "CreatedBy");
    formData.Add(new StreamContent(imageFile.OpenReadStream()), "ImageFile", imageFile.FileName);

    return _callApi.PostImageResponseDataAsync<M_Image>("Image/UploadImage", formData, accessToken);
}
```

Nguyên tắc:

- endpoint API string nằm trong service;
- tham số query/route phải được khai báo thành `Dictionary<string, dynamic> dictPars` rõ ràng trước khi gọi `_callApi`; không gọi helper map tham số trực tiếp ngay trong đối số của `_callApi`;
- request có body nghiệp vụ phải khai báo `Dictionary<string, dynamic> dictPars`, rồi map tường minh toàn bộ property được gửi từ `EM_*`/model thành từng cặp key-value trước khi gọi `PostResponseDataAsync` hoặc `PutResponseDataAsync`;
- `Dictionary<string, dynamic>` truyền vào `ICallBaseApi` là contract `multipart/form-data` của cặp UI/API hiện tại, không phải JSON: `Base_CallApi` phải chuyển mỗi cặp key-value thành form field, giá trị `null` thành chuỗi rỗng, list thành nhiều field cùng tên, `DateOnly` thành `yyyy-MM-dd`, số dùng invariant culture; chỉ serialize `application/json` khi caller truyền object/JToken không phải dictionary và endpoint API thực sự nhận JSON body;
- key của body dictionary phải giữ đúng PascalCase theo tên property C# (`"FullName"`, `"DepartmentId"`...); phải mở model thật và lấy đủ cả property kế thừa, không tự đoán hoặc bỏ sót field;
- nếu method đồng thời có query parameter và form body: dùng `dictQuery` cho query, `dictPars` cho body; truyền đúng overload `_callApi(..., dictPars, accessToken, dictQuery)`;
- request `multipart/form-data` phải khai báo `formData` trong chính method public, rồi map rõ từng field đúng tên contract API (`ImageFile`, `ImageListFile`, `File`, `ListFile`, `RefId`...);
- không tạo helper generic nhận `endpoint` rồi che khuất việc method nào gọi endpoint nào hoặc map field form nào; helper private chỉ được dùng cho thao tác kỹ thuật lặp lại như tạo `StreamContent`, không được che contract request;
- mỗi method service phải nhìn vào là xác định được endpoint, nguồn tham số, body/form và token được truyền đi;
- token truyền từ controller;
- không biến controller thành nơi build endpoint API thật.

---

# PHẦN IX — CUSTOM HOOK: CÁCH DÙNG CHUẨN

## 23. `custom-hook.js` LÀ HẠ TẦNG CRUD AJAX DÙNG CHUNG

File:

```text
wwwroot/core/js/custom-hook.js
```

Hiện public đúng **6 hook**:

```javascript
UseGetData(optionsObj, ...callbackFuncArr)
UseGetModal(optionsObj, ...callbackFuncArr)
UseGetPanel(optionsObj, ...callbackFuncArr)
UseSubmit(optionsObj, ...callbackFuncArr)
UseDelete(optionsObj, ...callbackFuncArr)
UseChangeStatus(optionsObj, ...callbackFuncArr)
```

Không tạo `UseXxxHook` thứ 7 chỉ vì một màn có khác biệt nhỏ. Nếu hook hiện tại không phù hợp contract, dùng AJAX tay tại feature hoặc nâng cấp hook có chủ đích sau khi đánh giá ảnh hưởng toàn source.

Hook đã xử lý nhiều việc chung như:

- validate options;
- AJAX failure;
- response envelope;
- toast lỗi;
- anti-forgery khi phù hợp;
- chống double click/double submit;
- Ladda;
- callback tuần tự, hỗ trợ async.

Do đó callback thành công **không cần gọi lại `CheckResponseIsSuccess`** nếu hook đã xác nhận success.

### 23.1. TRƯỚC KHI DÙNG HOOK: PHẢI XÁC NHẬN `custom-hook.js` ĐÃ TỒN TẠI TRONG PROJECT

Không phải project nào đi theo handbook này cũng đã có sẵn `wwwroot/core/js/custom-hook.js`. Trước khi viết code theo pattern `UseGetData/UseGetModal/UseGetPanel/UseSubmit/UseDelete/UseChangeStatus`:

1. Mở `wwwroot/core/js/custom-hook.js` và xác nhận file **thật sự tồn tại** trong project đang làm việc (không phải trong project tham khảo khác).
2. Xác nhận file đã được nhúng ở `_P_Scripts` (hoặc partial script tương đương) và 6 hook đang public đúng như liệt kê ở mục 23.
3. Nếu file **chưa có** trong project (project mới/project khác chưa nhúng hạ tầng hook này): **không tự bịa hook, không tự chép nguyên `custom-hook.js` từ project khác dán vào**. Viết theo khuôn AJAX tay cũ ở mục 31 (`$.get`/`$.post` + `CheckResponseIsSuccess` + `GetAjaxErrorResponse` + `LogAjaxError` + `ShowToastNoti`), miễn code vẫn sạch: có early return, có xử lý lỗi rõ, không lặp switch lỗi HTTP thủ công ở nhiều nơi.
4. Việc thêm mới `custom-hook.js` cho một project chưa có là quyết định kiến trúc, không tự làm giữa một task feature nhỏ; phải là quyết định riêng, có rà ảnh hưởng toàn site trước khi đưa vào.

Nói ngắn: **hook là tiện ích khi hạ tầng đã sẵn có, không phải điều kiện bắt buộc phải tồn tại.** AJAX tay đúng chuẩn helper (`utility_lib.js`) vẫn là code hợp lệ của source này khi hook chưa tồn tại.

---

## 24. `UseGetData`

Dùng khi cần GET JSON để:

- gán `_listXxx`;
- render bảng tay;
- render KPI;
- chart;
- dropdown động;
- dữ liệu phụ của màn.

Cú pháp:

```javascript
UseGetData({
    urlApi: '/digital-system/Company/GetList',
    paramObj: { status: 1 }
}, function (res) {
    _listCompany = res.data ?? [];
    RenderCompany();
});
```

`paramObj` có thể bỏ/null.

Nếu cần await trực tiếp:

```javascript
const res = await UseGetData({
    urlApi: '/digital-system/Example/GetDetail',
    paramObj: { id }
});

if (!res) return;
```

Không callback: hook trả full response khi success; lỗi trả `undefined`.

**Không dùng `UseGetData` chỉ để làm proxy cho DataTable `ajax:` nếu màn thật sự dùng DataTable, vì DataTable có request lifecycle riêng.**

---

## 25. `UseGetModal`

Dùng cho:

```text
bấm nút
→ GET partial
→ đổ vào modal
→ show modal
→ init plugin/bind form
```

Mặc định:

```text
modalElm = #modal_main
bodyElm  = #div_body_modal_main
```

Ví dụ thực tế gần với Company:

```javascript
function ShowCompanyAddOrEdit(elm, id) {
    _currentId = id || 0;

    UseGetModal({
        urlApi: `/digital-system/Company/P_AddOrEdit/${id}`,
        btnLaddaElm: elm
    }, function ($modalElm, $modalBodyElm) {
        $('[maxlength]').maxlength({
            alwaysShow: !0,
            warningClass: 'badge bg-success',
            limitReachedClass: 'badge bg-danger'
        });

        $('.select2_modal_main').select2({
            language: 'vi',
            dropdownParent: $('#div_body_modal_main')
        });

        InitSubmitAddOrEditForm();
    });
}
```

Nếu có modal riêng:

```javascript
UseGetModal({
    urlApi: '/digital-system/Example/P_Detail',
    paramObj: { id },
    modalElm: '#modal_detail',
    bodyElm: '#div_body_modal_detail',
    btnLaddaElm: elm
}, InitDetail);
```

Không viết lại GET + show/hide + overlay + Ladda bằng tay khi hook đáp ứng đúng nhu cầu.

---

## 26. `UseGetPanel`

Dùng cho form/chi tiết lớn cần chuyển:

```text
.first_view → .second_view
```

Mặc định:

```javascript
UseGetPanel({
    urlApi: '/digital-system/Example/P_CreateList',
    btnLaddaElm: elm
}, InitCreateList);
```

Có thể override:

```javascript
panelShowElm
panelHideElm
```

Callback nhận `$panelElm` và HTML partial.

---

## 27. `UseSubmit`

Dùng submit form `POST` hoặc `PUT`.

Bắt buộc:

```text
formElm      = HTMLFormElement thật
paramObj     = FormData
urlApi       = URL
method       = POST mặc định, hoặc PUT
```

Ví dụ:

```javascript
function InitSubmitAddOrEditForm() {
    $('#form_data').off('submit.company').on('submit.company', function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();

        let $formElm = $(this);
        if (!CheckValidationUnobtrusive($formElm)) {
            ShowToastNoti('warning', '', _resultActionResource.PleaseWrite);
            return false;
        }

        const paramObj = new FormData(this);
        paramObj.set('Id', _currentId);
        paramObj.set('Sort', $('#Sort').val() || 0);

        UseSubmit({
            formElm: this,
            paramObj: paramObj,
            urlApi: '/digital-system/Company/P_AddOrEdit'
        }, function () {
            $('#modal_main').modal('hide');
            ShowToastNoti('success', '', _resultActionResource.UpdateSuccess);
            LoadCompany();
        });
    });
}
```

Hook tự bổ sung `__RequestVerificationToken` từ DOM nếu FormData chưa có và token tồn tại.

Form Razor dùng `asp-for` phải lấy dữ liệu trực tiếp bằng `new FormData(this)` từ `HTMLFormElement` đang submit để giữ nguyên `name` do Tag Helper sinh ra và để model binder C# nhận đúng contract. Không tạo hàm dựng payload bằng cách khai báo lại mảng tên field rồi dùng `.find(...).val()`/`formData.set(...)` cho từng property; cách này lặp contract C# sang JS, dễ thiếu field, sai key hoặc làm rỗng dữ liệu. Chỉ dùng `FormData.set(...)` cho field thật sự cần bổ sung ngoài form hoặc cần chuẩn hóa/ghi đè theo nghiệp vụ (ví dụ ID state, sort, checkbox đặc biệt); không set lại các field `asp-for` đang có chỉ để sao chép value.

---

## 28. `UseDelete`

Contract hiện tại của hook là **HTTP DELETE**.

```javascript
function DeleteCompany(id) {
    UseDelete({
        urlApi: '/digital-system/Company/Delete',
        paramObj: { id }
    }, function () {
        LoadCompany();
    });
}
```

Controller phải khớp verb, ví dụ:

```csharp
[HttpDelete]
[ValidateAntiForgeryToken]
public async Task<JsonResult> Delete(int id)
{
    ...
}
```

**Không ép dùng hook nếu endpoint hiện tại là POST.** Hoặc sửa endpoint theo kiến trúc nếu được phép, hoặc dùng luồng phù hợp hiện tại.

---

## 29. `UseChangeStatus`

Contract hiện tại của hook là **HTTP PUT** + `confirmTitle` bắt buộc.

```javascript
UseChangeStatus({
    urlApi: '/digital-system/Example/UpdateStatus',
    paramObj: { id, status },
    confirmTitle: 'Cập nhật trạng thái?'
}, function () {
    LoadData();
});
```

Nếu controller đang là `[HttpPost] ToggleStatus`, không gọi hook PUT một cách máy móc. **HTTP method của hook và action phải khớp.**

---

## 30. CALLBACK CỦA HOOK

Callback:

- phải là function;
- chạy đúng thứ tự truyền vào;
- có thể `async`;
- `return false` dừng chuỗi callback;
- throw được xem là lỗi thật và hook xử lý/log.

Ví dụ:

```javascript
UseSubmit(optionsObj,
    function (res) {
        UpdateLocalState(res);
    },
    async function () {
        await ReloadSummary();
    }
);
```

Không truyền callback “cho có”.

---

# PHẦN X — `utility_lib.js`: HÀM CÓ SẴN PHẢI TÌM TRƯỚC KHI VIẾT MỚI

## 31. RESPONSE / ERROR

Các helper quan trọng:

```javascript
CheckResponseIsSuccess(res)
CheckResponseIsSuccessToRedirect(res)
GetAjaxErrorResponse(xhr)
LogAjaxError(url, method, xhr)
ShowToastNoti(type, title, message, timeout, position, icon)
```

AJAX tay nên có pattern:

```javascript
$.get('/digital-system/Example/GetList', paramObj, function (res) {
    if (!CheckResponseIsSuccess(res)) return;
    // success
}).fail(function (xhr) {
    LogAjaxError('/digital-system/Example/GetList', 'GET', xhr);
    CheckResponseIsSuccess(GetAjaxErrorResponse(xhr));
});
```

Không tự viết switch `401/403/404/500` riêng ở từng màn nếu helper đã xử lý.

## 32. PANEL / OVERLAY

Có sẵn:

```javascript
ShowHidePanel(...)
ShowPanel(...)
HidePanel(...)
BackToTable(...)
BackToTableNoResize(...)
BackToTableResize(...)
ShowOverlay(...)
HideOverlay(...)
ShowOverlay3Dot(...)
HideOverlay3Dot(...)
ShowOverlayLoadingButton(...)
HideOverlayLoadingButton(...)
```

Không tạo `ToggleSecondViewNew()` nếu chỉ bọc lại các hàm này.

## 33. VALIDATION / OUTPUT TRONG TEMPLATE JS

**HTML dựng trong JS chỉ dùng template literal và `${}` để map biến vào.** Viết thẳng giá trị, không bọc thêm lớp encode:

```javascript
// Đúng
`<td>${companyObj?.name ?? ''}</td>`
`<span class="badge bg-primary">${item.shavingSessionName ?? '--'}</span>`

// Sai
`<td>${$('<span>').text(companyObj?.name ?? '').html()}</td>`
`<td>${textRenderer.display(companyObj?.name ?? '')}</td>`
const safeName = $('<span>').text(companyObj?.name ?? '').html();
```

Cấm trong code nghiệp vụ mới và khi refactor:

- `$('<span>').text(...).html()`, `textRenderer.display(...)`, `HtmlEncode`, `HtmlEncodeString`, `escape...` bọc quanh biến trong template.
- Biến trung gian kiểu `safeX`/`encodedX` chỉ để encode rồi mới chèn vào template.
- Function phụ/helper chỉ để dựng một đoạn HTML hoặc chuỗi cho đúng một màn: viết thẳng trong hàm `Load.../Render...` (xem mục 18).

Vẫn dùng bình thường:

- Cột DataTable chỉ hiển thị text thuần: `render: $.fn.dataTable.render.text()` (không dựng HTML).
- Gán text vào một phần tử DOM: `.text(value)` / `textContent`.
- Razor: `@Model.Xxx` (tự encode).
- `.html(html)` chỉ nhận chuỗi đã dựng bằng template literal ở trên.

Có sẵn:

```javascript
CheckValidationUnobtrusive($form)
DataTable: $.fn.dataTable.render.text()
DOM: .text(value) hoặc textContent
IsNullOrEmty(...)
```

Lưu ý `IsNullOrEmty` đang có tên như vậy trong source. Không tạo thêm `IsNullOrEmpty2` chỉ để sửa chính tả API cũ.

## 34. DATE / NUMBER / WEIGHT

Source có các helper dạng:

```javascript
DateToYYYYMMDD(...)
FormatToMMYYYY(...)
FormatDecimalRound(...)
GetWeightUnitScale(...)
FormatWeightScaled(...)
FormatScaledText(...)
ConvertKgToTan(...)
```

Report phải dùng helper chung nếu cùng cách format, tránh mỗi file tự làm tròn khác nhau.

## 35. DOM/ROW/PAGING

Có:

```javascript
GetFakeId()
ShowPanelWhenDone(...)
ShowModalWhenDone(...)
BuildModalMainHeader(...)
```

## 36. EDITOR

Source có helper editor như:

```javascript
InitEditorContent(...)
InitEditorContentWithTemplate(...)
GetContentsCKEditor(...)
InitCKEditorFull(...)
```

Nếu cần CKEditor, tìm và dùng helper hiện có trước khi tự init lại từ đầu.

## 37. QUY TẮC THÊM HELPER MỚI

Chỉ thêm vào `utility_lib.js` khi:

- dùng thật ở ≥2 module hoặc rõ ràng là hạ tầng toàn site;
- tên generic nhưng không mơ hồ;
- không chứa endpoint nghiệp vụ cụ thể;
- không làm thay nhiệm vụ của hook/plugin đã có.

Nếu chỉ một màn dùng: giữ trong JS màn đó.

---

# PHẦN XI — CRUD END-TO-END CHUẨN

## 38. BỘ FILE CHUẨN CHO MỘT CRUD

Ví dụ `Company`:

```text
Models/Company/M_Company.cs
Services/S_Company.cs
Areas/DigitalSystem/Controllers/CompanyController.cs
Areas/DigitalSystem/Views/Company/Index.cshtml
Areas/DigitalSystem/Views/Company/P_AddOrEdit.cshtml
wwwroot/controllers/digital-system/company.js
```

Có thể thêm CSS page nếu thật sự cần.

---

## 39. MODEL + EDIT MODEL

Ví dụ cấu trúc:

```csharp
public class M_Company
{
    public int Id { get; set; }
    public string Code { get; set; }
    public string Name { get; set; }
    public int Status { get; set; }
}

public class EM_Company
{
    public int Id { get; set; }

    [Required(ErrorMessage = "Vui lòng nhập mã")]
    public string Code { get; set; }

    [Required(ErrorMessage = "Vui lòng nhập tên")]
    public string Name { get; set; }

    public int Status { get; set; }
}
```

Nguyên tắc:

- EM chỉ cần field form thật sự cần.
- Không bắt EM kế thừa M chỉ để đỡ gõ property.
- DataAnnotation dùng cho validation form.
- Nếu source API model hiện tại đã có annotation vì lý do riêng, không xóa máy móc.

---

## 40. SERVICE CRUD

Khung tham khảo:

```csharp
public interface IS_Company
{
    Task<ResponseData<List<M_Company>>> GetListByFullParam(string accessToken, string sequenceStatus = null, string searchText = null, int page = 1, int record = 1000);
    Task<ResponseData<M_Company>> GetById(string accessToken, int id);
    Task<ResponseData<M_Company>> CreateUpdate(string accessToken, EM_Company model, string accountId);
    Task<ResponseData<M_Company>> Update(string accessToken, EM_Company model, string accountId);
    Task<ResponseData<M_Company>> UpdateStatus(string accessToken, int id, int status, string accountId);
    Task<ResponseData<M_Company>> Delete(string accessToken, int id, string accountId);
    Task<List<SelectListItem>> GetOptions(string accessToken);
}

public class S_Company : IS_Company
{
    private readonly ICallBaseApi _callApi;

    public S_Company(ICallBaseApi callApi)
    {
        _callApi = callApi;
    }

    // methods...
}
```

Delete trong một số API là soft-delete qua `UpdateStatus(-1)`. **Chỉ áp dụng khi API/domain đó đúng pattern**, không tuyên bố mọi delete toàn hệ là soft-delete nếu endpoint không hỗ trợ.

---

## 41. CONTROLLER CRUD

Controller pattern:

```csharp
[Area("DigitalSystem")]
[Authorize]
public class CompanyController : BaseControllerArea<CompanyController>
{
    private readonly IS_Company _s_Company;

    public CompanyController(IS_Company s_Company)
    {
        _s_Company = s_Company;
    }

    public IActionResult Index()
    {
        return View();
    }

    [HttpGet]
    public async Task<JsonResult> GetList()
    {
        var res = await _s_Company.GetListByFullParam(_accessToken);
        return Json(new M_JResult(res));
    }
}
```

Action partial Add/Edit:

```csharp
[HttpGet]
public async Task<IActionResult> P_AddOrEdit(int id = 0)
{
    var model = new EM_Company();

    if (id > 0)
    {
        var res = await _s_Company.GetById(_accessToken, id);
        if (res.result != 1) return Json(new M_JResult(res));
        model = _mapper.Map<EM_Company>(res.data);
    }

    return PartialView(model);
}
```

Submit:

```csharp
[HttpPost]
[ValidateAntiForgeryToken]
public async Task<JsonResult> P_AddOrEdit(EM_Company model)
{
    if (!ModelState.IsValid)
        return Json(new M_JResult(0, new error(0, DataAnnotationExtensionMethod.GetErrorMessage(ModelState)), null));

    var res = await _s_Company.CreateUpdate(_accessToken, model, _accountId);
    return Json(new M_JResult().MapData(res));
}
```

**Tên method/constructor/error helper phải đối chiếu controller cùng loại trong source trước khi copy nguyên mẫu.**

---

## 42. VIEW INDEX

Khung hiện tại:

```cshtml
@{
    ViewData["Title"] = "Quản trị · Công ty";
}

@section Styles {
    <partial name="_P_StylesPartial" />
}

@section Scripts {
    <partial name="_P_ValidationScripts" />
    <partial name="_P_ScriptsPartial" />
    <script src="~/controllers/digital-system/company.js" asp-append-version="true"></script>
}

<div id="company_page" class="container-fluid px-0">
    ...
</div>

<partial name="_P_ModalMain" />
```

**Nhưng các feature partial trên không phải boilerplate bắt buộc cho mọi màn.** Chỉ nhúng `_P_StylesPartial` / `_P_ScriptsPartial` khi màn thật sự cần bundle DataTable/select2/plugin tương ứng hoặc đang theo pattern của sibling view.

---

## 43. PARTIAL FORM

Partial nên:

- khai `@model EM_Xxx`;
- có `<form id="form_data" ...>`;
- có `@Html.AntiForgeryToken()` cho action mutate;
- dùng Tag Helpers `asp-for`;
- dùng `<span asp-validation-for>`;
- dùng Bootstrap grid/form classes;
- footer có button cancel/save;
- không tự nhúng lại Bootstrap/jQuery.

Ví dụ:

```cshtml
@model EM_Company

<form id="form_data" method="post">
    @Html.AntiForgeryToken()

    <div class="modal-header">
        <h5 class="modal-title">@(Model.Id > 0 ? "Cập nhật" : "Thêm mới")</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
    </div>

    <div class="modal-body">
        <input type="hidden" asp-for="Id" />
        <div class="row g-3">
            <div class="col-md-6">
                <label class="form-label">Mã</label>
                <input asp-for="Code" class="form-control" />
                <span asp-validation-for="Code" class="text-danger small"></span>
            </div>
        </div>
    </div>

    <div class="modal-footer">
        <button type="button" class="btn btn-light border" data-bs-dismiss="modal">Hủy</button>
        <button type="submit" class="btn btn-success ladda-button" data-style="expand-right">Lưu</button>
    </div>
</form>
```

---

## 44. JS CRUD END-TO-END

```javascript
let _currentId = 0;
let _listCompany = [];

$(document).ready(function () {
    LoadCompany();
});

// Lấy danh sách.
async function LoadCompany() {
    await UseGetData({
        urlApi: '/digital-system/Company/GetList'
    }, function (res) {
        _listCompany = res.data ?? [];
        RenderCompany();
    });
}

// Render danh sách.
function RenderCompany() {
    let html = '';

    $.each(_listCompany, function (index, companyObj) {
        html += `
            <tr>
                <td>${companyObj?.code ?? ''}</td>
                <td>${companyObj?.name ?? ''}</td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-primary" onclick="ShowCompanyAddOrEdit(this, ${Number(companyObj?.id) || 0})">Sửa</button>
                    <button class="btn btn-sm btn-outline-danger" onclick="DeleteCompany(${Number(companyObj?.id) || 0})">Xóa</button>
                </td>
            </tr>`;
    });

    if (!html) {
        html = '<tr><td colspan="3" class="text-center text-muted py-4">Chưa có dữ liệu</td></tr>';
    }

    $('#grid_company').html(html);
}

// Mở modal thêm/sửa.
function ShowCompanyAddOrEdit(elm, id) {
    _currentId = Number(id) || 0;

    UseGetModal({
        urlApi: `/digital-system/Company/P_AddOrEdit/${_currentId}`,
        btnLaddaElm: elm
    }, function () {
        $('[maxlength]').maxlength({
            alwaysShow: !0,
            warningClass: 'badge bg-success',
            limitReachedClass: 'badge bg-danger'
        });

        $('.select2_modal_main').select2({
            language: 'vi',
            dropdownParent: $('#div_body_modal_main')
        });

        InitSubmitAddOrEditForm();
    });
}

// Bind submit form modal.
function InitSubmitAddOrEditForm() {
    $('#form_data').off('submit.company').on('submit.company', function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();

        let $formElm = $(this);
        if (!CheckValidationUnobtrusive($formElm)) {
            ShowToastNoti('warning', '', _resultActionResource.PleaseWrite);
            return false;
        }

        const paramObj = new FormData(this);
        paramObj.set('Id', _currentId);

        UseSubmit({
            formElm: this,
            paramObj: paramObj,
            urlApi: '/digital-system/Company/P_AddOrEdit'
        }, function () {
            $('#modal_main').modal('hide');
            ShowToastNoti('success', '', _resultActionResource.UpdateSuccess);
            LoadCompany();
        });
    });
}

// Xóa dữ liệu.
function DeleteCompany(id) {
    UseDelete({
        urlApi: '/digital-system/Company/Delete',
        paramObj: { id: Number(id) || 0 }
    }, function () {
        LoadCompany();
    });
}
```

Đây là **khung hướng dẫn**, không phải lý do để thay toàn bộ code cũ nếu module hiện tại có yêu cầu đặc thù.

## 44.1. CÁC LUỒNG CRUD THƯỜNG GẶP

Khi nhận task CRUD, trước tiên xác định màn thuộc luồng nào. Không phải CRUD nào cũng cần đủ cả sáu thao tác.

### A. Load danh sách → render

```text
ready/filter
→ UseGetData
→ Controller.GetList
→ Service.GetList...
→ API
→ res.data
→ gán _listXxx
→ RenderXxx
```

```javascript
function LoadData() {
    UseGetData({
        urlApi: '/digital-system/Example/GetList',
        paramObj: { status: -1 }
    }, function (res) {
        _listExample = res.data ?? [];
        RenderData();
    });
}
```

Dùng cho Bootstrap table render tay, KPI, dropdown, card, chart hoặc list custom.

### B. Thêm mới bằng modal

```text
button Thêm
→ ShowAddOrEdit(elm, 0)
→ UseGetModal
→ Controller GET P_AddOrEdit(id = 0)
→ Partial form rỗng
→ init plugin
→ bind submit
→ UseSubmit
→ Controller POST
→ Service CreateUpdate
→ success
→ đóng modal
→ reload list
```

`0` phải mang nghĩa “thêm mới” trong module đó.

### C. Sửa bằng modal

```text
button Sửa
→ ShowAddOrEdit(elm, id > 0)
→ UseGetModal
→ Controller GET P_AddOrEdit(id)
→ Service.GetById
→ map M_ → EM_
→ Partial form có dữ liệu
→ UseSubmit
→ reload list
```

Thêm và sửa nên dùng chung `P_AddOrEdit` nếu form gần giống nhau; không tạo `P_Add` + `P_Edit` chỉ vì khác tiêu đề.

### D. Form lớn / chi tiết bằng panel

```text
first_view
→ UseGetPanel
→ load partial vào second_view
→ init form/plugin
→ thao tác
→ BackToTable*
```

Dùng khi form dài, nhiều bảng con, nhiều dòng hoặc modal không đủ không gian.

### E. Xem chi tiết chỉ đọc

```text
button Chi tiết
→ UseGetModal hoặc UseGetPanel
→ GET P_Detail
→ render read-only
```

Không dùng `UseSubmit` nếu không có mutation.

### F. Xóa

```text
button Xóa
→ UseDelete
→ confirm
→ HTTP DELETE đúng contract
→ Controller
→ Service/API
→ success
→ reload list hoặc cập nhật state
```

Nếu endpoint cũ đang dùng verb khác, phải đối chiếu contract trước; không đổi verb chỉ để ép dùng hook.

### G. Đổi trạng thái

```text
button/badge trạng thái
→ UseChangeStatus
→ confirmTitle
→ HTTP PUT đúng contract
→ Controller
→ Service.UpdateStatus
→ reload/cập nhật UI
```

Status phải dùng đúng enum/sentinel của domain; không suy diễn `0/1/-1` nếu API khác.

### H. Tìm kiếm / lọc

```text
input/select/date
→ lấy giá trị
→ normalize
→ LoadData()
→ truyền paramObj
→ render lại
```

Không tạo một state filter phức tạp nếu có thể đọc trực tiếp từ DOM tại thời điểm load.

### I. Dropdown phụ thuộc

```text
select cha change
→ UseGetData
→ lấy list con
→ render option
→ reset option cũ
```

Nếu select nằm trong modal, init Select2 sau khi partial đã được inject.

### J. Thêm/sửa nhiều dòng một lần

```text
UseGetPanel
→ render các .tr_data
→ AddRow/DeleteRow bằng fakeId
→ validate từng dòng
→ gom list object
→ JSON.stringify
→ FormData/jsonData
→ UseSubmit hoặc AJAX đúng contract
```

Không gửi mỗi dòng thành một request nếu API đã có endpoint batch.

### Quy tắc chọn hook

| Nhu cầu | Hook chuẩn |
|---|---|
| GET JSON | `UseGetData` |
| GET partial vào modal | `UseGetModal` |
| GET partial vào panel | `UseGetPanel` |
| Submit POST/PUT form | `UseSubmit` |
| Xóa | `UseDelete` |
| Đổi trạng thái | `UseChangeStatus` |

---

# PHẦN XII — RENDER LIST, TABLE VÀ DATATABLE

## 45. KHÔNG ÉP MỌI `Index` PHẢI DÙNG DATATABLE

Source `Web_RubberDigitalSystem` hiện có nhiều màn render tay bằng Bootstrap table; các JS controller chính hiện không bắt buộc DataTable. `Report` thậm chí chủ động không nhúng bundle DataTable/select2.

Do đó lựa chọn theo thứ tự:

1. nhìn sibling screen cùng khu vực;
2. nếu list vừa/nhỏ và cần UI custom: render tay;
3. nếu feature thật sự cần search/sort/export/server-side behavior của DataTable: dùng DataTable;
4. không thêm DataTable chỉ vì “mọi bảng phải DataTable”.

## 46. RENDER TAY

Dùng template literal:

```javascript
let html = _listData.map(function (itemObj) {
    return `<tr>...</tr>`;
}).join('');

$('#grid_data').html(html);
```

Không nối chuỗi dài bằng `+` nếu template literal rõ hơn.

> Không có mục `47` — số mục nhảy từ `46` sang `48` có chủ đích (giữ nguyên để không phải renumber toàn bộ `48`–`149` phía sau, tránh phá vỡ tham chiếu ở `CLAUDE.md`/`AGENTS.md`). Nếu cần thêm nội dung mới cho khu vực Render list/DataTable, dùng số phụ như `46.1` thay vì chiếm lại `47`.

## 46.1. CỘT TEXT DÀI TRONG DATATABLE/RENDER TAY — CẮT 1 DÒNG, BẤM XEM CHI TIẾT

Cột hiển thị text tự do dài (tiêu đề, nội dung, mô tả, ghi chú, remark...) **không được để wrap nhiều dòng làm vỡ layout bảng**. Bắt buộc dùng helper dùng chung `RenderClickableTruncatedText(text, onclickString)` tại `wwwroot/controllers/common/layout.js` (được nạp ở mọi trang qua layout):

```javascript
{
    data: 'remark',
    render: function (data, type, rowObj) {
        if (type !== 'display') return data ?? '';
        return RenderClickableTruncatedText(data, `ShowAddOrEdit(${Number(rowObj?.id) || 0})`);
    }
}
```

Quy tắc:

1. Cắt 1 dòng bằng CSS (`text-truncate` + `d-inline-block` + `max-width:100%`), không cắt bằng đếm từ/ký tự — tránh vẫn wrap khi cột hẹp hoặc responsive.
2. Tham số 2 là chuỗi JS gọi hàm xem chi tiết **đã tồn tại sẵn và luôn khả dụng cho mọi dòng** (không phụ thuộc trạng thái/quyền) — ví dụ `ShowAddOrEdit(id)` khi nút Cập nhật luôn hiển thị bất kể status, hoặc hàm xem riêng như `ShowNotificationDetail(id)`.
3. Nếu hành động xem/sửa của trang bị điều kiện theo trạng thái/quyền (không phải dòng nào cũng có), **không** wire trực tiếp vào `RenderClickableTruncatedText` — giữ nguyên render tay hoặc tạo hàm xem riêng luôn khả dụng trước, tránh bấm vào ô text lại mở nhầm hành động không có quyền.
4. Áp dụng khi thêm/sửa cột danh sách mới có text dài; không cần refactor hàng loạt màn cũ ngoài phạm vi đang sửa.

## 48. DATATABLE — CHỈ KHI FEATURE DÙNG

Khi màn dùng DataTable, ưu tiên tách cấu hình đủ đọc:

```javascript
let dataTable;

const dataParamsTable = function () {
    return {
        url: '/digital-system/Example/GetList',
        type: 'GET',
        dataSrc: function (response) {
            return CheckResponseIsSuccess(response) && Array.isArray(response.data)
                ? response.data
                : [];
        },
        error: function (xhr) {
            LogAjaxError('/digital-system/Example/GetList', 'GET', xhr);
            CheckResponseIsSuccess(GetAjaxErrorResponse(xhr));
        }
    };
};

const columnTable = function () {
    return [
        { data: 'name' },
        { data: 'status', className: 'text-center' }
    ];
};

function LoadDataTable() {
    if (dataTable) {
        dataTable.ajax.reload(null, false);
        return;
    }

    dataTable = $('#table_main').DataTable({
        ajax: dataParamsTable(),
        columns: columnTable(),
        language: _languageDataTalbeObj
    });
}
```

Không khởi tạo lại DataTable trên cùng DOM mà không kiểm soát instance.

---

# PHẦN XIII — MODAL, PANEL VÀ MULTI-ROW

## 49. MODAL CHUNG

Source đã có:

```cshtml
<partial name="_P_ModalMain" />
```

Partial này cung cấp:

```text
#modal_main
#div_body_modal_main
```

Không copy nguyên HTML modal vào mỗi Index nếu modal chung đáp ứng được.

## 50. SELECT2 TRONG MODAL

Sau khi partial được nạp động:

```javascript
$('.select2_modal_main').select2({
    language: 'vi',
    dropdownParent: $('#div_body_modal_main')
});
```

`dropdownParent` tránh lỗi focus/z-index trong Bootstrap modal.

## 51. MAXLENGTH

Init sau khi DOM partial đã có:

```javascript
$('[maxlength]').maxlength({
    alwaysShow: !0,
    warningClass: 'badge bg-success',
    limitReachedClass: 'badge bg-danger'
});
```

Không init plugin cho element chưa tồn tại rồi mong partial sau đó tự nhận.

## 52. PANEL `first_view / second_view`

Dùng cho form/chi tiết lớn:

```html
<div class="first_view">...</div>
<div class="second_view" style="display:none;"></div>
```

Mở bằng `UseGetPanel` hoặc `ShowHidePanel` tùy luồng; quay về bằng `BackToTable*`.

## 53. MULTI-ROW ADD/EDIT

Pattern tham khảo từ source GHG phù hợp khi người dùng cần nhập nhiều dòng một lần.

DOM row:

```html
<tr class="tr_data tr_${fakeId}" data-fakeid="${fakeId}" data-id="${id}">
    ...
</tr>
```

ID tạm:

```javascript
const fakeId = GetFakeId();
```

Các ranh giới hàm nên rõ:

```javascript
ChemicalRowHtml(itemObj)
AddChemicalRow()
DeleteChemicalRow(fakeId)
SaveData()
```

Submit list:

```javascript
let listRowData = [];
let hasError = false;

$('#tbody_chemical_data').find('.tr_data').each(function () {
    let $trElm = $(this);
    $trElm.removeClass('table-danger');

    const code = $trElm.find('[name="code"]').val()?.trim() ?? '';
    if (!code) {
        hasError = true;
        $trElm.addClass('table-danger');
        return;
    }

    listRowData.push({
        id: Number($trElm.data('id')) || 0,
        code
    });
});

if (hasError) {
    ShowToastNoti('warning', '', 'Vui lòng kiểm tra các dòng được đánh dấu đỏ.');
    return false;
}

let formData = new FormData();
formData.set('jsonData', JSON.stringify(listRowData));
```

**Không mặc định mọi API multi-row đều nhận field `jsonData`.** Đây là pattern chỉ dùng khi endpoint của feature đúng contract đó.

---

# PHẦN XIV — DATEPICKER VÀ NGÀY GIỜ

## 54. BOOTSTRAP DATEPICKER

Source report hiện có bootstrap-datepicker. Khi màn đã dùng plugin này:

- nhúng asset một lần ở view/layout phù hợp;
- init sau khi DOM có;
- đồng bộ format UI và format API;
- không thêm Flatpickr chỉ để làm cùng việc trong một màn nếu project đã chuẩn hóa datepicker tại module đó.

Ví dụ:

```javascript
$('#input_from_date').datepicker({
    format: 'dd/mm/yyyy',
    autoclose: true,
    todayHighlight: true
});
```

Trước khi gửi API, chuẩn hóa bằng helper có sẵn như `DateToYYYYMMDD` nếu API cần `yyyy-MM-dd`.

## 55. `datetime-local`

Browser trả dạng gần:

```text
2026-08-10T08:30
```

Không tự cắt chuỗi tùy tiện nếu API cần timezone/seconds. Kiểm tra endpoint/service/model thực tế rồi chuẩn hóa một lần tại boundary.

Nguyên tắc:

- UI format phục vụ người dùng;
- payload format phục vụ API;
- không trộn hai format trong cùng state mà không đặt tên rõ.

---

# PHẦN XV — EVENT BINDING VÀ DOM

## 56. EVENT CHO PARTIAL ĐỘNG

Form partial có thể mở nhiều lần, vì vậy phải tránh double-bind.

Ưu tiên namespace:

```javascript
$('#form_data')
    .off('submit.company')
    .on('submit.company', SubmitCompanyForm);
```

Hoặc nếu giữ anonymous callback theo file hiện tại thì vẫn phải `off` trước `on`.

Không:

```javascript
$('#form_data').on('submit', ...);
```

mỗi lần mở modal mà không unbind.

## 57. `preventDefault` VÀ `stopImmediatePropagation`

Submit AJAX thường:

```javascript
function SubmitCompanyForm(e) {
    e.preventDefault();
    e.stopImmediatePropagation();
    ...
}
```

Không thêm `stopPropagation` vào mọi click nếu không cần.

## 58. INLINE `onclick`

Source hiện có inline `onclick` cho action button. Có thể dùng khi:

- action đơn giản;
- gọi function public của chính JS màn;
- không nhét business logic dài vào attribute.

Tốt:

```html
<button onclick="ShowCompanyAddOrEdit(this, 1)">Sửa</button>
```

Không:

```html
<button onclick="if(...) { $.ajax({... rất dài ...}) }">...</button>
```

---

# PHẦN XVI — BOOTSTRAP 5, CSS VÀ TEMPLATE

## 59. THỨ TỰ ƯU TIÊN UI

Khi thiết kế UI:

```text
1. Bootstrap 5 utility/component
2. Component/class của template đã nhúng trong source
3. Class reusable đã có trong layout.css
4. CSS page-specific
5. Inline style chỉ cho trường hợp thật sự nhỏ/dynamic
```

Không nhảy thẳng xuống CSS thuần 200 dòng cho một layout Bootstrap làm được bằng `row`, `col-*`, `d-flex`, `gap-*`, `p-*`, `m-*`, `text-*`, `border-*`, `rounded-*`.

## 60. BOOTSTRAP 5 LÀ NỀN CHUNG

Ưu tiên các component chuẩn:

- grid;
- card;
- table;
- form-control/form-select;
- modal;
- nav/tabs;
- dropdown;
- badge;
- button;
- spinner;
- tooltip;
- responsive utilities.

CSS custom chỉ thêm phần Bootstrap/template không biểu đạt được.

## 61. KHI SOURCE ĐÃ NHÚNG TEMPLATE

Trước khi code UI:

1. Mở partial style/script của project.
2. Xác định template nào đang dùng và version nào nằm trong repo.
3. Mở CSS/JS compiled header hoặc package metadata nếu cần.
4. Xem HTML mẫu trong source hiện tại.
5. Xem tài liệu chính thức của **đúng template**, nhưng không mặc định docs mới nhất giống version repo.
6. Dùng class/component template trước khi tự vẽ bằng CSS.

### 61.1. Ví dụ `Web_VrgGhg`: HUD

Source tham khảo `Web_VrgGhg` nhúng:

```html
<link href="~/assets/admin/css/vendor.min.css" rel="stylesheet">
<link href="~/assets/admin/css/app.min.css" rel="stylesheet">

<script src="~/assets/admin/js/vendor.min.js"></script>
<script src="~/assets/admin/js/app.min.js"></script>
```

File trong source ghi HUD v2.0.0. Tài liệu chính thức có thể xem tại:

```text
https://seantheme.com/hud/
https://seantheme.com/hud/documentation/index.html
```

**Lưu ý:** documentation online hiện có thể là version mới hơn source. Chỉ dùng để hiểu component; markup/class cuối cùng phải đối chiếu asset version đang nằm trong repo.

### 61.2. `card-arrow` của HUD

Source GHG sử dụng motif:

```html
<div class="card-arrow">
    <div class="card-arrow-top-left"></div>
    <div class="card-arrow-top-right"></div>
    <div class="card-arrow-bottom-left"></div>
    <div class="card-arrow-bottom-right"></div>
</div>
```

Nếu project đang dùng HUD và asset đã có `.card-arrow`, **dùng lại class template**. Không viết một bộ pseudo-element/CSS mới chỉ để bắt chước card-arrow.

Ví dụ:

```html
<div class="card position-relative">
    <div class="card-body">
        Nội dung
    </div>
    <div class="card-arrow">
        <div class="card-arrow-top-left"></div>
        <div class="card-arrow-top-right"></div>
        <div class="card-arrow-bottom-left"></div>
        <div class="card-arrow-bottom-right"></div>
    </div>
</div>
```

### 61.3. Nếu source dùng template khác

Không hardcode quy chuẩn HUD cho mọi project. Quy tắc chung là:

```text
Template đang có > CSS custom tự chế
Bootstrap 5 > layout CSS thuần lặp lại
Version trong repo > ví dụ mới nhất trên web
```

Nếu template khác:

- tìm partial style/script;
- tìm file vendor/app theme;
- tìm class/component tương tự trong source;
- dùng đúng asset local;
- chỉ thêm CSS custom khi component không đáp ứng.

## 62. KHÔNG SỬA TEMPLATE COMPILED

Không sửa:

```text
vendor.min.css
app.min.css
vendor.min.js
app.min.js
core/lib/**
```

để chữa một màn.

Override ở CSS project/page nếu thực sự cần.

---

# PHẦN XVII — LAYOUT VÀ PARTIAL CSS/JS

## 63. `_LayoutDigitalSystem` VÀ `_LayoutMaster`

Area `DigitalSystem` dùng `_LayoutDigitalSystem`, và layout này dựa trên shared `_LayoutMaster`.

`_LayoutMaster` chịu trách nhiệm app shell chung:

- `<head>`;
- meta;
- `_P_Styles`;
- header/navigation/content/footer;
- `_P_ClientContext`;
- `_P_Scripts`;
- page sections `Styles`/`Scripts`.

Không dựng lại `<html><head><body>` ở từng Area view.

## 64. `_P_Styles`

Đây là global CSS baseline. Source hiện nhúng các thành phần như:

- manifest/favicon;
- Bootstrap;
- Bootstrap Icons;
- SweetAlert2;
- iziToast;
- Ladda;
- `layout.css`.

Nếu Bootstrap đã ở `_P_Styles`, không nhúng lại Bootstrap ở mỗi View.

## 65. `_P_Scripts`

Global JS baseline hiện gồm các nhóm như:

- jQuery;
- Bootstrap bundle;
- SweetAlert2;
- iziToast;
- moment + locale;
- Ladda;
- bootstrap-maxlength;
- jquery validation/unobtrusive;
- `utility_lib.js`;
- `custom-hook.js`;
- common bundles/hubs/virtual assistant;
- common online/offline/layout behaviors.

Vì vậy JS màn có thể dùng các helper global này mà không nhúng lại vendor.

## 66. `_P_StylesPartial` / `_P_ScriptsPartial`

Đây là **feature bundle bổ sung**, không phải global baseline bắt buộc cho mọi trang.

`_P_StylesPartial` hiện nạp bundle CSS như DataTable/libs.

`_P_ScriptsPartial` hiện nạp bundle JS DataTable/libs.

Quy tắc:

- màn CRUD đang dùng bundle này: tiếp tục theo sibling view;
- màn không dùng DataTable/select2/plugin bundle: không thêm chỉ vì boilerplate;
- Report hiện là ví dụ chủ động không nhúng hai partial này.

## 67. `_P_ValidationScripts`

Dùng khi layout/view hiện tại cần validation script riêng. Vì `_P_Scripts` global cũng đã có validation ở source hiện tại, **không mù quáng nhúng trùng**; xem sibling view và thứ tự layout thật.

## 68. `_P_ModalMain`

Đây là modal dùng chung. View cần modal chuẩn chỉ cần:

```cshtml
<partial name="_P_ModalMain" />
```

Không copy modal HTML nhiều nơi.

---

# PHẦN XVIII — REPORT/DASHBOARD LÀ NGOẠI LỆ CÓ CHỦ ĐÍCH

## 69. KHÔNG ÁP “1 MÀN = 1 JS” MỘT CÁCH MÁY MÓC CHO AGGREGATE REPORT

Màn CRUD bình thường: một JS nghiệp vụ chính là lựa chọn tốt.

Nhưng `Report/Index.cshtml` là aggregate screen và hiện tải nhiều submodule:

```text
report.js              # orchestrator/shared report behavior
order.js
order-export.js
rb-farm-group.js
map.js
factory.js
factory-quasa.js
monthly-summary.js
ghg.js
```

Đây là ngoại lệ hợp lệ vì mỗi file là một report domain riêng, không phải chia một CRUD nhỏ thành 10 file.

Nguyên tắc split report:

- `report.js`: điều phối/navigation/shared state thật sự chung;
- mỗi submodule: load/render/destroy của một report riêng;
- CSS submodule nằm dưới `css/pages/report/`;
- không cho submodule truy cập state nội bộ của submodule khác một cách ngẫu nhiên;
- nếu cần contract chung, đặt rõ tại orchestrator.

## 70. THƯ VIỆN REPORT

Report hiện có thể dùng:

- ApexCharts;
- Leaflet/MapLibre;
- html2pdf;
- bootstrap-datepicker;
- helper format/weight/date.

Không đưa toàn bộ các thư viện này vào global layout chỉ vì một report dùng.

## 71. CHART LIFECYCLE

Khi render lại partial/report:

- giữ reference chart nếu thư viện yêu cầu destroy;
- destroy instance trước khi tạo lại;
- không tạo chart trùng vào cùng DOM;
- xử lý no-data rõ;
- format tooltip/axis bằng helper chung nếu cùng đơn vị.

---

# PHẦN XIX — THƯ VIỆN: CÁCH CHỌN VÀ CÁCH NHÚNG

## 72. TRƯỚC KHI CÀI THƯ VIỆN MỚI

Tìm trong:

```text
wwwroot/core/lib/
wwwroot/assets/
Pages/Shared/_P_Styles.cshtml
Pages/Shared/_P_Scripts.cshtml
Pages/Shared/_P_StylesPartial.cshtml
Pages/Shared/_P_ScriptsPartial.cshtml
```

Nếu đã có thư viện đáp ứng nhu cầu, dùng bản hiện có.

## 73. PAGE-SPECIFIC LIBRARY

Nếu chỉ một màn cần library lớn:

```cshtml
@section Styles {
    <link ... asp-append-version="true" />
}

@section Scripts {
    <script ... asp-append-version="true"></script>
    <script src="~/controllers/digital-system/example.js" asp-append-version="true"></script>
}
```

Thứ tự:

```text
vendor/plugin dependency
→ plugin
→ JS màn
```

JS màn phải nạp cuối sau dependency.

## 74. `asp-append-version`

Dùng cho static asset do project kiểm soát khi phù hợp để cache-busting.

Không tự thêm query random timestamp vào mỗi request static.

---

# PHẦN XX — C# MODEL / SERVICE / CONTROLLER CHI TIẾT

## 75. MODEL

Model phải phản ánh dữ liệu API/domain, không chứa JS/UI concern.

Không đặt:

```csharp
public string ButtonClass { get; set; }
public string HtmlRow { get; set; }
```

vào data model chỉ để render một màn, trừ khi API thật trả metadata đó có chủ đích.

## 76. EM — EDIT MODEL

EM dùng cho form:

- validation;
- field user được phép nhập;
- tránh bind cả model API khổng lồ;
- có thể có `SelectListItem`/UI-specific field nếu pattern source của form đó cần, nhưng không biến EM thành service container.

## 77. SERVICE

Service không render UI và không gọi toast.

Service chỉ:

- build param;
- gọi API;
- trả `ResponseData<T>`;
- map options nhẹ nếu đúng trách nhiệm của service web.

## 78. `GetOptions()`

Nhiều service có pattern tạo dropdown option từ list active. Nếu module đã có `GetOptions()`, controller dùng lại.

Không gọi `GetList` rồi tự map `SelectListItem` ở 10 controller khác nhau nếu service đã chuẩn hóa.

## 79. CONTROLLER

Controller cần giữ mỏng:

```text
nhận request
→ validate web contract
→ lấy context/token
→ gọi service
→ map nếu cần
→ return
```

Tránh helper private vụn kiểu:

```csharp
private int SafeInt(...)
private string SafeString(...)
private bool IsValidId(...)
```

chỉ để bọc một phép parse đơn giản dùng một lần.

### 79.1. KHÔNG GẮN ATTRIBUTE CHỈ NGUỒN BINDING TRÊN PARAMETER

Controller UI/BFF không viết `[FromQuery]`, `[FromRoute]`, `[FromBody]`, `[FromForm]`, `[FromHeader]` hoặc `[FromServices]` trên parameter action. Ưu tiên model binding mặc định theo pattern source:

```csharp
[HttpPut]
public async Task<JsonResult> UpdateForMember(EM_AccountForMember model)
```

Nếu `PUT multipart/form-data` không bind ổn định vào complex parameter, không thêm `[FromForm]`. Bỏ model khỏi parameter và chủ động gọi model binder mặc định:

```csharp
[HttpPut]
public async Task<JsonResult> UpdateForMember()
{
    EM_AccountForMember model = new();
    await TryUpdateModelAsync(model);

    if (!ModelState.IsValid)
        return Json(...);

    var response = await _s_Account.UpdateForMember(_accessToken, model);
    return Json(new M_JResult(response));
}
```

Trước khi đổi chữ ký action phải kiểm tra request `content-type`, payload thật, JS gửi dữ liệu và Controller cùng loại. Không đọc `Request.Form` thủ công, không tự map từng field trong Controller và không sửa Core binder chỉ để chữa một action.
### 79.2. VIEWBAG, VIEWDATA VÀ SET DROPDOWN

Controller chuẩn bị dropdown trước khi trả `View`/`PartialView`:

```csharp
var response = await _s_Department.GetListByFullParam(...);
List<VM_SelectDropDown> data = response.result == CommonConstants.API_SUCCESS_RESULT
    ? _mapper.Map<List<VM_SelectDropDown>>(response.data ?? [])
    : [];

SetDropDown("DepartmentId", data, model.DepartmentId);
```

Quy tắc:

- Dữ liệu option chuẩn dùng `VM_SelectDropDown` với `Id` và `Name`.
- Dùng `SetDropDown`/`SetMultiSelectDropDown` có sẵn; không tự lặp `new SelectList(..., "Id", "Name", ...)` ở từng Controller.
- Key phải trùng tên Razor đọc qua `asp-items="ViewBag.{Key}"` hoặc `ViewData["Key"]`.
- Form edit phải truyền selected ID từ model; không chỉ tải danh sách rồi bỏ selected value.
- Multi-select truyền danh sách ID đã chuẩn hóa thành chuỗi.
- Dropdown filter không có lựa chọn mặc định thì bỏ selected ID; không tự dùng `0`/`"0"` như một option nếu contract không có sentinel đó.
- Khi API lỗi hoặc data null, vẫn gán danh sách rỗng để partial render ổn định.
- Nếu option không theo contract `VM_SelectDropDown` (ví dụ DTO raw có field riêng và chỉ dùng một chỗ), có thể dựng `SelectList` trực tiếp; không ép map chỉ để dùng helper.
- `ViewBag` dành cho dữ liệu phụ trợ render View. Dữ liệu nghiệp vụ chính vẫn truyền bằng model/typed ViewModel, không nhét toàn bộ object graph vào `ViewBag`.
- Action trả lại View sau validation failure phải nạp lại dropdown trước khi render.

## 80. ASYNC

API call là async; dùng `await` xuyên controller/service. Không `.Result`, `.Wait()` trong request path.

---

# PHẦN XXI — PERMISSION VÀ BẢO MẬT

## 81. AUTHORIZE

Controller Area cần `[Authorize]` khi màn yêu cầu đăng nhập.

Một số màn còn dùng:

```csharp
[AccountTypeAuthorize(...)]
[PermissionAuthorize(...)]
```

Không tự tạo check role string mới ở mỗi action nếu permission infrastructure đã có.

## 82. PERMISSION STRING

Permission hiện theo nhóm function/controller/action constants. Khi thêm quyền:

- dùng constants hiện có;
- bám đúng convention;
- không hardcode chuỗi rải rác nếu có constant;
- permission thiếu/sai phải fail closed theo hạ tầng hiện tại.

## 83. ANTI-FORGERY

Action mutate nên có:

```csharp
[ValidateAntiForgeryToken]
```

Form partial:

```cshtml
@Html.AntiForgeryToken()
```

Hook create/update/delete đã hỗ trợ token theo contract. AJAX tay phải gửi token đúng pattern của source.

## 84. OUTPUT TRONG TEMPLATE JS VÀ RAZOR

Razor mặc định encode text khi dùng `@Model.Xxx`. Với JS, HTML chỉ dựng bằng template literal và `${}` map biến trực tiếp; không bọc encode, không tạo helper encode (chi tiết mục 33).

---

# PHẦN XXII — META, SEO, PWA VÀ TRANG NỘI BỘ

## 85. META NẰM Ở LAYOUT GỐC

`_LayoutMaster.cshtml` hiện quản lý:

- charset;
- viewport;
- title;
- description/keywords/author/publisher;
- theme-color;
- canonical/hreflang;
- Open Graph;
- Twitter metadata;
- JSON-LD;
- robots policy;
- cache policy;
- manifest/favicon thông qua partial.

Không copy toàn bộ meta vào mỗi `Index.cshtml`.

## 86. TRANG NỘI BỘ VÀ `noindex`

Đây là ứng dụng đăng nhập/nội bộ nên layout hiện có policy robots phù hợp kiểu `noindex, nofollow` ở khu vực private.

Không thay thành `index,follow` chỉ vì “SEO tốt hơn”.

Public landing page nếu có yêu cầu SEO là case khác và phải thiết kế meta theo mục tiêu public.

## 87. TITLE MỖI MÀN

View đặt:

```cshtml
@{
    ViewData["Title"] = "...";
}
```

Layout dùng giá trị này để tạo title nhất quán.

## 88. PWA

Source có manifest/service worker/PWA JS. Không xóa manifest/icon/service worker chỉ vì không thấy dùng trực tiếp trong một View. Phải tìm reference toàn source.

---

# PHẦN XXIII — CONFIG, SECRET VÀ ENVIRONMENT

## 89. `appsettings*.json`

Ba file hiện có cùng nhóm top-level chính:

```text
Logging
AllowedHosts
ApiSettings
Supplier
GhgApi
MailSMTPConfig
```

Quy tắc:

- schema environment nên đồng bộ;
- secret production không hardcode vào source nếu deployment có secret provider/environment variable;
- không chép URL/token/password vào controller/JS;
- config thuộc môi trường để appsettings/options.

## 90. OPTIONS BINDING

`Program.cs` đang bind các config type như `Config_ApiSettings`, `Config_MailSMTPConfig`, `Config_Supplier`.

Nếu thêm config mới, ưu tiên Options pattern đồng bộ thay vì đọc `IConfiguration["..."]` rải rác khắp feature.

---

# PHẦN XXIV — COMMENT VÀ FORMAT

## 91. COMMENT

Comment giải thích **ý định**, không kể lại cú pháp.

Tốt:

```javascript
// Nạp lại danh sách sau khi lưu để đồng bộ dữ liệu server.
LoadCompany();
```

Không cần:

```javascript
// Gán id bằng id.
_currentId = id;
```

Mỗi function nghiệp vụ có thể có một comment tiếng Việt ngắn ngay trên hàm nếu tên hàm chưa đủ rõ.

Trong function dài, dùng một comment ngắn để ngăn các cụm logic quan trọng, ví dụ `//Kiểm tra dữ liệu`,
`//Lọc danh sách`, `//Dựng HTML`, `//Cập nhật giao diện`. Comment đặt ngay trên cụm, chỉ nêu mục đích và không kể
lại cú pháp. Không comment mọi câu lệnh hoặc lặp lại tên biến.

Trong hàm có nhiều bước, ghi chú ngắn ngay trước mỗi bước khó nhận ra khi đọc lướt, kể cả bước khởi tạo UI, gắn sự kiện, lọc dữ liệu và xử lý kết quả. Dùng vài từ rõ nghĩa; không bỏ hết comment trong hàm chỉ vì tên hàm đã có ý nghĩa.

## 92. KHÔNG COMMENT “KỂ CHUYỆN” QUÁ DÀI TRONG SOURCE

Handbook này giải thích chi tiết; code production thì comment ngắn.

Không viết 10 dòng comment trước một `if` đơn giản.

## 93. QUY CHUẨN TRÌNH BÀY CODE VÀ XUỐNG DÒNG

Mục tiêu là **đọc ngang nhanh nhưng không tạo dòng quá dài**. Source này không theo kiểu formatter cực đoan “mỗi tham số/mỗi attribute một dòng”.

### 93.1. Nguyên tắc chung

- Một câu lệnh ngắn, rõ nghĩa → giữ **một dòng**.
- Một dòng bắt đầu khó đọc hoặc khoảng trên **120–140 ký tự** → cân nhắc xuống dòng theo cụm logic; đây là ngưỡng thực dụng, không phải lint cứng.
- Không xuống dòng chỉ vì có 2–3 parameter ngắn.
- Không nhồi nhiều bước nghiệp vụ khác nhau vào cùng một dòng.
- Mỗi statement độc lập nên một dòng.
- Giữa các cụm logic khác mục đích phải có **đúng một dòng trống**: lấy/chuẩn hóa dữ liệu → kiểm tra điều kiện → xử lý dữ liệu → render/gọi API. Không dính `let/const`, `if`, vòng lặp và block render thành một khối đặc; cũng không chèn 2–4 dòng trống liên tiếp.
- Các biến cùng phục vụ một bước để liền thành một cụm. Cách một dòng khi chuyển sang bước khác; riêng biến điều kiện
  `is...`/`has...`/`can...` phải dính sát `if` sử dụng nó, không chèn dòng trắng. Trong callback/block lồng nhau cũng
  áp dụng y hệt, không chỉ ở cấp ngoài của function.
- `if` early-return rất ngắn được phép một dòng.
- Block có nhiều thao tác phải dùng `{ }` và xuống dòng.
- Object/config/array nhiều field xuống dòng theo từng field/item.
- Callback có `{ ... }` nên xuống dòng thân callback.
- Template HTML có cấu trúc nhiều thẻ dùng template literal nhiều dòng.
- Comment ngắn đặt trên block cần giải thích; không chèn comment làm vỡ một expression đơn giản.

### 93.2. JavaScript — function và lời gọi hàm

Giữ ngang khi ngắn:

```javascript
LoadData();
ShowAddOrEdit(this, id);
ShowToastNoti('warning', '', 'Vui lòng chọn công ty.');
const companyId = Number($('#select_company').val()) || 0;
```

Object options của hook nên xuống dòng:

```javascript
UseGetData({
    urlApi: '/digital-system/Company/GetList',
    paramObj: { status, keyword }
}, function (res) {
    _listCompany = res.data ?? [];
    RenderCompany();
});
```

Không viết:

```javascript
UseGetData(
    {
        urlApi:
            '/digital-system/Company/GetList',
        paramObj:
            {
                status:
                    status
            }
    }
);
```

Quy tắc xuống dòng object literal ở trên áp dụng cho MỌI object nhiều field (≥ 3-4 field), không riêng options của hook — kể cả object trả về (`return {...}`) hay object truyền cho hàm khác:

```javascript
function GetReportMetric(metricKey) {
    if (metricKey === EN_REPORT_METRIC.WATER) {
        return {
            key: metricKey,
            dry: 'waterDry',
            fresh: 'water',
            label: 'Mủ nước'
        };
    }

    return {
        key: EN_REPORT_METRIC.TOTAL,
        dry: 'totalDry',
        fresh: 'totalFresh',
        label: 'Mủ nước + Mủ tạp'
    };
}
```

Object 1-2 field ngắn vẫn được giữ một dòng như ví dụ `LoadData()`/`ShowAddOrEdit()` ở trên.

Nhịp trình bày bắt buộc bên trong function/callback:

```javascript
function RenderData(response) {
    let list = response.data || [];
    let activeList = list.filter(x => x.status === 1);

    let isEmpty = activeList.length === 0;
    if (isEmpty) {
        $('#tbody_data').html(EMPTY_ROW_HTML);
        return;
    }

    let rowsHtml = activeList.map(x => `
        <tr>
            <td>${x.name}</td>
        </tr>`).join('');

    $('#tbody_data').html(rowsHtml);
}
```

Không trình bày dính liền `let...` → `if...` → `let...map(...)` như một khối đặc. Mục tiêu là nhìn khoảng trắng đã nhận ra từng bước xử lý.

### 93.3. JavaScript — `if`

Early return một câu ngắn:

```javascript
if (!companyId) return false;
```

Có nhiều hành động thì mở block:

```javascript
if (!companyId) {
    ShowToastNoti('warning', '', 'Vui lòng chọn công ty.');
    $('#select_company').focus();
    return false;
}
```

Không nhồi:

```javascript
if (!companyId) { ShowToastNoti('warning', '', 'Vui lòng chọn công ty.'); $('#select_company').focus(); return false; }
```

Điều kiện ghép nhiều ý hoặc phải đọc lại mới hiểu phải đặt thành biến boolean có nghĩa trước khi `if`:

```javascript
let isCodeValid = Number.isInteger(Number(code)) && Number(code) > 0;
let isInputValid = selectedWorkerObj && isCodeValid && startDate;

if (!isInputValid) {
    ShowToastNoti('warning', '', 'Vui lòng nhập đủ thông tin.');
    return;
}
```

Tên ưu tiên: `is...`, `has...`, `can...`, `should...`. Không tạo biến cho điều kiện đơn giản như `if (!id) return;`.

### 93.4. JavaScript — callback `map/filter/reduce/forEach`

Có block thì xuống dòng:

```javascript
_listCompany = list.filter(function (companyObj) {
    return Number(companyObj?.status) === 1;
});
```

Arrow một expression ngắn được phép một dòng:

```javascript
const listId = _listCompany.map(x => x.id);
```

Khi dựng danh sách HTML, không dùng `map(...).join('')` rồi nhét thẳng vào `.html()` hoặc `.append()`.
Phải khai báo biến HTML, dùng `$.each` nối từng phần tử, sau đó mới cập nhật DOM một lần:

```javascript
let html = '';

$.each(_listCompany, function (index, companyObj) {
    html += `
        <tr>
            <td>${companyObj.code}</td>
            <td>${companyObj.name}</td>
        </tr>`;
});

$tbodyElm.html(html);
```

`map` chỉ dùng khi thật sự cần tạo mảng dữ liệu mới, không dùng để render HTML. Không `.append()` trong từng vòng lặp;
ghép đủ vào biến rồi `.html(html)` hoặc `.append(html)` đúng một lần để dễ đọc và tránh thao tác DOM lặp.

### 93.5. JavaScript — DOM

Các lệnh DOM độc lập, mỗi lệnh một dòng:

```javascript
$('#div_total').text(total);
$('#div_approved').text(approved);
$('#div_pending').text(pending);
```

Không gộp nhiều lệnh DOM bằng `;` trên cùng dòng để “tiết kiệm dòng”.

Danh sách tải bất đồng bộ phải dùng `ShowOverlay`/`HideOverlay` trên thẻ bọc có
`position-relative`; không render dòng giả “Đang tải...” vào bảng. Nội dung trống vẫn phải giữ khung giao diện và
hiển thị `--` hoặc thông báo cố định, không dùng toán tử ba ngôi lồng nhau để quyết định nội dung hiển thị.

Với bảng thêm nhiều dòng hoặc danh sách nháp:

- mỗi dòng dùng `id="tr_data_${GetFakeId()}"` và một class dòng chung;
- dữ liệu cần submit đặt trong input có class rõ nghĩa bên trong dòng;
- khi submit, lấy danh sách dòng một lần, rồi dùng `$rowElm.find(...)` đọc input của chính dòng đó;
- không tạo thêm mảng state chỉ để sao chép lại dữ liệu đã có trong DOM;
- xóa dòng bằng fake ID; chỉ render lại trạng thái trống khi bảng không còn dòng dữ liệu.

```javascript
let fakeId = GetFakeId();
let html = `
    <tr id="tr_data_${fakeId}" class="tr_data_item">
        <td>
            ${itemObj.name || '--'}
            <input type="hidden" class="input_item_id" value="${itemObj.id}">
        </td>
    </tr>`;

$tbodyElm.append(html);
```

Biến dùng cho lọc, validation hoặc điều kiện phải khai báo sát khối xử lý bên dưới. Với `if` có toast hoặc cập nhật
trạng thái lỗi UI, đặt tên điều kiện trước rồi mới kiểm tra; ưu tiên `is...`, `has...`, `can...`. Thông báo hướng dẫn,
trùng dữ liệu hoặc lỗi người dùng có thể sửa dùng `info`; badge/alert cảnh báo dữ liệu trên UI dùng màu `info`, chỉ
dùng `danger` cho hành động hoặc trạng thái nguy hiểm thật sự.

Không chèn dòng trắng giữa biến điều kiện và `if` sử dụng biến đó. `if` nằm trong callback/vòng lặp vẫn phải xuống
dòng và có đủ `{ }`; không viết thân `if` cùng dòng. Tương tự, biến `html` phải nằm sát `$.each`; chỉ cách một dòng
trước lệnh `.html(html)` hoặc `.append(html)` để phân tách bước dựng chuỗi và bước cập nhật DOM.

Khi danh sách rỗng, ưu tiên `.empty()` vùng nội dung và hiển thị một toast `info`; không tự dựng thêm `<th>`, `<tr>`,
`<td>` chỉ để báo không có dữ liệu nếu khung ngoài đã thể hiện đủ ngữ cảnh. Với `UseGetData`, gọi `ShowOverlay`,
`await UseGetData`, `HideOverlay`, rồi kiểm tra response; không bọc `try/catch/finally` máy móc khi hook đã xử lý lỗi.

### 93.6. C# — chữ ký method

Method ngắn giữ một dòng:

```csharp
public async Task<JsonResult> GetList(int status = -1)
```

Nhiều parameter dài mới xuống theo nhóm:

```csharp
public async Task<ResponseData<List<M_Item>>> GetListByFullParam(
    string accessToken,
    int companyId,
    int? departmentId = null,
    string searchText = null)
```

Không bắt mỗi method 2–3 parameter ngắn phải rớt thành nhiều dòng.

### 93.7. C# — object/dictionary initializer

Nên xuống dòng từng item:

```csharp
var dictPars = new Dictionary<string, dynamic>
{
    { "companyId", companyId },
    { "departmentId", departmentId },
    { "searchText", searchText }
};
```

Một object rất ngắn có thể giữ ngang nếu dễ đọc:

```csharp
return Json(new { result = 1, data = model });
```

### 93.8. Razor/HTML

Tag ngắn giữ ngang:

```html
<button type="button" class="btn btn-sm btn-success" onclick="ShowAddOrEdit(this, 0)">Thêm</button>
```

Tag có nhiều attribute dài mới xuống:

```html
<input asp-for="Name"
       class="form-control"
       maxlength="250"
       placeholder="Nhập tên công ty" />
```

Các thẻ con có cấu trúc (`table/thead/tbody/tr/td`, button có icon, card-arrow...) phải tách đúng tầng; không ghép nhiều thẻ mở/đóng trên một dòng dài. Nhóm attribute liên quan có thể cùng dòng nếu tổng thể vẫn dễ đọc.

Không viết mỗi class Bootstrap trên một dòng. Chuỗi class là một giá trị:

```html
<div class="d-flex align-items-center justify-content-between gap-2">
```

### 93.9. Template literal HTML

Markup có cấu trúc nên xuống dòng:

```javascript
return `
    <tr>
        <td>${code}</td>
        <td>${name}</td>
        <td class="text-end">${actionHtml}</td>
    </tr>`;
```

Trong template literal, thẻ có nhiều attribute phải xuống dòng theo nhóm và phần text/icon nên nằm ở dòng con. Không để chuỗi HTML dài chạy ngang chỉ để giảm số dòng:

```javascript
return `
    <button type="button" class="btn btn-sm btn-danger"
        onclick="DeleteItem(${item.id})">
        <i class="fa-solid fa-trash-can me-1"></i>Xóa
    </button>`;
```

HTML cực ngắn được phép một dòng:

```javascript
const emptyHtml = '<div class="text-muted text-center py-4">Chưa có dữ liệu</div>';
```

### 93.10. Không “format vì đẹp” làm code khó diff

Tránh:

- đổi toàn file từ dấu `'` sang `"` khi task không liên quan;
- rớt toàn bộ attribute/parameter thành từng dòng;
- gom ngược toàn bộ code thành một dòng;
- format hàng nghìn dòng chỉ vì sửa một logic nhỏ;
- đổi indent của vùng không đụng tới.

Patch càng tập trung thì review càng dễ.

### 93.11. SỐ LƯỢNG PARAMETER VÀ KHÔNG GOM PARAM THÀNH HELPER

- Method/function có **1–5 parameter ngắn**: giữ chữ ký trên **một dòng**, không xuống dòng dù có thể chia được. Xuống dòng ở trường hợp này làm chữ ký khó đọc hơn, không dễ hơn.
- Method/function có **từ 6–7 parameter trở lên** (hoặc parameter có kiểu/generic dài): mới xuống dòng theo từng parameter một dòng như mục 93.6.
- Action Controller: ưu tiên giữ chữ ký ngắn trên một dòng nếu số param còn ít; nếu route thật sự cần nhiều param thì chấp nhận xuống dòng theo mục 93.6, **nhưng không vì vậy mà gom nhiều parameter rời thành một object/DTO tham số chỉ để chữ ký ngắn lại**. Chỉ dùng model/object tham số khi nhóm đó **đã là một khái niệm nghiệp vụ rõ** (ví dụ `EM_Company model`, một `M_FilterRequest` khi filter thật sự nhiều field cùng thuộc một khối lọc) — không tạo object chỉ để né việc chữ ký dài.
- JavaScript khi gọi hàm/hook truyền **object literal** (options của hook, `paramObj`, body JSON nhiều field...): luôn xuống dòng theo từng field để dễ đọc, **không phụ thuộc số lượng field còn ít hay nhiều** — đây là cấu trúc dữ liệu truyền đi, khác với parameter đơn lẻ của function.
- **Không tạo helper/wrapper chỉ để "gom nhiều parameter rời lại cho gọn"** (ví dụ viết riêng `BuildXxxParams(a, b, c, d)` chỉ để trả về một object rồi gọi tiếp) khi không có lý do nghiệp vụ thật. Đây là over-engineer theo đúng triết lý ở mục 0.3 — không tạo tầng trung gian chỉ để né chữ ký dài.

---

# PHẦN XXV — LỖI THƯỜNG GẶP VÀ VÙNG CORE KHÔNG ĐƯỢC ĐỤNG

## 94. VÙNG CORE / HẠ TẦNG — MẶC ĐỊNH KHÔNG ĐỤNG

Các vùng sau không phải nơi sửa feature thông thường:

| Vùng | Quy tắc |
|---|---|
| `Libs/Lib/CallBaseApi.cs`, `Base_CallApi.cs` | Không sửa chỉ để thêm endpoint; endpoint mới nằm trong `S_*`. |
| `Libs/Lib/ResponseData.cs`, `M_JResult` và envelope core | Không đổi shape response cho một màn riêng. |
| Auth/permission/session middleware | Chỉ sửa khi task thật sự thuộc xác thực/phân quyền và phải test toàn hệ. |
| `BaseController*` | Không thêm logic riêng một feature; đây là context nền dùng chung. |
| `wwwroot/core/js/custom-hook.js` | Là core AJAX UI; đổi phải rà tất cả nơi gọi 6 hook. |
| `wwwroot/core/js/utility_lib.js` | Shared helper; không nhét logic chỉ dùng một màn. |
| `Pages/Shared/**` | Layout/partial toàn site; sửa phải kiểm tra nhiều màn. |
| `Program.cs` | DI/auth/route/pipeline; không sửa theo kiểu thử-sai cho một màn. |
| `wwwroot/core/lib/**` | Vendor — **không sửa trực tiếp**. |
| `wwwroot/core/compress/**` | Bundle/minified artifact — **không sửa tay**. |
| `.min.js`, `.min.css`, template vendor trong `assets/**` | Override ở source/project layer, không patch vendor. |

**Feature mới bình thường chỉ nên tập trung vào:** `Models/{Domain}`, `Services/S_*`, `Areas/DigitalSystem/Controllers`, `Areas/DigitalSystem/Views`, `wwwroot/controllers/digital-system`, `wwwroot/css/pages`.

## 95. CÁC LỖI KIẾN TRÚC THƯỜNG GẶP

### 95.1. Sai Area / sai URL

Sai:

```text
/Admin/Company/GetList
```

Source chính:

```text
/digital-system/Company/GetList
```

Luôn đối chiếu `[Area]`, route trong `Program.cs` và sibling JS.

### 95.2. Tự `AddScoped` service feature

Sai khi `AddProjectServices()` đã auto-register `S_* ↔ IS_*`.

Service mới phải đúng convention thay vì thêm DI tay.

### 95.3. Sửa `CallBaseApi` để thêm endpoint

Sai tầng. Thêm method ở `IS_* / S_*`, rồi Controller gọi service.

### 95.4. Controller tự tạo `HttpClient` hoặc truy DB

Controller là BFF mỏng. Không bỏ qua Service/API architecture.

## 96. CÁC LỖI HOOK / AJAX THƯỜNG GẶP

- Viết AJAX tay dù `UseGetData`, `UseGetModal`, `UseGetPanel`, `UseSubmit`, `UseDelete`, `UseChangeStatus` đã đúng contract.
- Gọi `UseDelete` vào endpoint không phải DELETE.
- Gọi `UseChangeStatus` vào endpoint không phải PUT.
- Callback của hook lại gọi `CheckResponseIsSuccess` lần nữa dù hook đã xác nhận success.
- Không dùng `.off().on()` khi bind form động → mở modal nhiều lần tạo nhiều request.
- Init plugin trước khi partial/panel có DOM.
- Không dừng/reload UI đúng chỗ sau mutation.
- Tạo hook thứ 7 chỉ để phục vụ một màn đặc biệt.

Khi hook không khớp contract thật, **không ép dùng**; dùng AJAX tay đúng chuẩn hoặc thay đổi core hook có chủ đích sau khi rà ảnh hưởng.

## 97. CÁC LỖI DỮ LIỆU / DEFAULT THƯỜNG GẶP

- Dùng `0`, `-1`, `null` thay nhau mà không hiểu sentinel API.
- Parameter bắt buộc nhưng lại khai `= 0` để khỏi validate.
- `int?` bị ép về `0` làm mất nghĩa “không truyền”.
- Controller và Service khai default khác nhau.
- Property C# đổi thành camelCase chỉ để giống JSON.
- Check null nhiều tầng dù optional chaining/fallback đã đủ.
- Không encode user text trước khi đưa vào template HTML.

## 98. CÁC LỖI UI / PLUGIN THƯỜNG GẶP

- Init Select2 trước khi modal partial được inject.
- Select2 trong modal thiếu `dropdownParent`.
- Duplicate Bootstrap/jQuery/plugin vì không kiểm tra shared partial.
- Sửa trực tiếp vendor/minified.
- Ép DataTable cho mọi bảng dù module sibling render tay.
- Viết CSS custom trong khi Bootstrap/template đã có utility tương đương.
- Tách một CRUD nhỏ thành quá nhiều file JS.
- Dồn ngược toàn bộ report lớn vào một file khổng lồ dù đã có ranh giới domain rõ.

## 99. CÁC LỖI SECURITY / ERROR THƯỜNG GẶP

- Mutation không có anti-forgery khi project/action yêu cầu.
- Bọc encode/helper trong template JS (`$('<span>').text(...).html()`, `HtmlEncode`, `safeX`) hoặc tạo function phụ chỉ để dựng HTML cho một màn (mục 33).
- Tự viết switch HTTP error khác nhau ở từng màn.
- 401 hết session bị hiểu nhầm thành JSON success/HTML partial.
- Hardcode token/secret/config môi trường vào JS/C# feature.
- Sửa permission/auth core cho một lỗi UI cục bộ.
- `UseDeveloperExceptionPage()` và `UseExceptionHandler("/error/500")` đăng ký cùng lúc trong Development khiến exception thật bị nuốt, luôn ra trang 500 branded thay vì stack trace. Program.cs phải tách rõ: Development chỉ `UseDeveloperExceptionPage()`, Production mới `UseHsts()` + `UseExceptionHandler("/error/500")`.
- `ErrorController.Status` (trang 500 chung) phải log exception thật qua `ILogger` (lấy từ `HttpContext.Features.Get<IExceptionHandlerPathFeature>()?.Error`) trước khi render View — không được để lỗi biến mất không dấu vết ở Production.

## 100. CÁC LỖI SOURCE / FILE THƯỜNG GẶP

- Mojibake: xuất hiện `Ã`, `Â`, `áº`, `á»`, `Æ°`, `Æ¡`, `â€`.
- Xóa file “không thấy dùng” mà không grep reference.
- Quên rằng service được reflection auto-register.
- Xóa partial/CSS/image được tham chiếu động từ JS/template.
- Format toàn file gây diff khổng lồ.
- Tạo `helper-new.js`, `common2.js`, `final.js` thay vì sửa đúng file trách nhiệm.
- Cú pháp collection expression `[]`/`?? []` (C# 12) trong `.cshtml` bị `RazorRuntimeCompilation` báo lỗi biên dịch (`Invalid expression term '['`) dù cùng cú pháp chạy được trong `.cs`. Trong Razor code block luôn dùng `new List<T>()` thay vì `[]`.

Trước khi xóa hoặc sửa core: **grep reference → đọc nơi đăng ký → build → test nhiều màn**.

---

# PHẦN XXVI — QUY TRÌNH TẠO MỘT MODULE MỚI

## 115. BƯỚC 1 — XÁC ĐỊNH MODULE GẦN NHẤT

Ví dụ tạo `Product` CRUD:

- xem `Company`/`Area`;
- xác định API thật;
- xác định permission;
- xác định có modal hay panel;
- xác định list render tay hay DataTable;
- xác định plugin cần dùng.

## 116. BƯỚC 2 — MODEL

Tạo:

```text
Models/Product/M_Product.cs
```

Gồm `M_Product`, `EM_Product` nếu có form.

## 117. BƯỚC 3 — SERVICE

Tạo:

```text
Services/S_Product.cs
```

với:

```text
IS_Product
S_Product : IS_Product
```

Không cần AddScoped tay nếu convention đúng.

## 118. BƯỚC 4 — MAPPER

Nếu controller cần map `M_Product ↔ EM_Product`, thêm `CreateMap`.

## 119. BƯỚC 5 — CONTROLLER

Tạo:

```text
Areas/DigitalSystem/Controllers/ProductController.cs
```

Bám Area/Auth/Permission của màn cùng loại.

## 120. BƯỚC 6 — VIEW

Tạo:

```text
Areas/DigitalSystem/Views/Product/Index.cshtml
Areas/DigitalSystem/Views/Product/P_AddOrEdit.cshtml
```

Dùng layout/partial shared có sẵn.

## 121. BƯỚC 7 — JS

Tạo:

```text
wwwroot/controllers/digital-system/product.js
```

Khung:

```text
state
ready
Load
Render
ShowAddOrEdit
InitSubmit
Delete/UpdateStatus
```

Dùng hooks.

## 122. BƯỚC 8 — CSS

Chỉ tạo:

```text
wwwroot/css/pages/product.css
```

nếu Bootstrap + layout class không đủ.

## 123. BƯỚC 9 — ROUTE

Nếu cần URL page tường minh, thêm route DigitalSystem đúng pattern trong `Program.cs`.

## 124. BƯỚC 10 — TEST LUỒNG

Test ít nhất:

```text
page load
list load
empty data
add
validation
edit
invalid API result
delete/status
401/session expired
double-click
modal reopen
mobile layout
Vietnamese text
```

---

# PHẦN XXVII — QUY TRÌNH CHO AI KHI NHẬN TASK

## 125. AI PHẢI ĐỌC SOURCE TRƯỚC KHI CODE

Trước sửa feature, AI phải tìm:

1. Controller hiện tại.
2. View/partial hiện tại.
3. JS hiện tại.
4. Service hiện tại.
5. Model hiện tại.
6. Helper/hook được gọi.
7. 1 sibling module cùng loại.

Không trả code theo trí nhớ framework chung khi source đã có pattern riêng.

## 126. AI KHÔNG ĐƯỢC TỰ “NÂNG CẤP KIẾN TRÚC” NGOÀI TASK

Không tự:

- chuyển jQuery sang React/Vue;
- thêm TypeScript;
- thêm repository/unit-of-work vào Web BFF;
- đổi routing toàn hệ;
- thay toàn bộ hook;
- chuyển Bootstrap sang framework CSS khác;
- thay thư viện chart;
- đổi naming convention.

trừ khi user yêu cầu.

## 127. AI PHẢI ƯU TIÊN PATCH NHỎ, ĐÚNG TẦNG

Ví dụ task “thêm API list theo companyId”:

```text
S_*: thêm method API
Controller: thêm action BFF
JS: gọi action bằng UseGetData
View: chỉ thêm DOM nếu cần
```

Không sửa `CallBaseApi`, Program, layout nếu không cần.

## 128. AI PHẢI KIỂM TRA CONTRACT TRƯỚC KHI DÙNG HOOK

- GET JSON → `UseGetData`.
- GET partial modal → `UseGetModal`.
- GET partial panel → `UseGetPanel`.
- POST/PUT form → `UseSubmit`.
- DELETE → `UseDelete`.
- PUT status → `UseChangeStatus`.

Nếu HTTP verb/response khác: không ép hook.

## 129. AI PHẢI KIỂM TRA THƯ VIỆN TRƯỚC KHI VIẾT CSS/JS MỚI

Đặc biệt:

```text
Bootstrap 5
Bootstrap Icons
SweetAlert2
iziToast
Ladda
moment
select2
maxlength
ApexCharts
Leaflet/MapLibre
CKEditor
html2pdf
DataTable
```

## 130. AI PHẢI GIỮ ENCODING

Sau sửa:

- validate UTF-8;
- grep mojibake;
- không làm hỏng BOM/tếng Việt;
- không rewrite toàn file bằng encoding khác nếu chỉ patch vài dòng.

---

# PHẦN XXVIII — CHECKLIST NGẮN TRƯỚC COMMIT

## 131. CHỈ RÀ NHỮNG ĐIỂM CỐT LÕI

- [ ] Đúng Area/route `/digital-system/...`; Controller → Service → `ICallBaseApi`.
- [ ] File nằm đúng tầng; không sửa core/vendor/minified chỉ để giải quyết feature.
- [ ] Tên file/hàm/biến/id/class bám convention module hiện tại.
- [ ] `int`/`int?`/`0`/`-1`/`null` đúng contract, không tự đoán sentinel.
- [ ] Dùng đúng một trong 6 hook khi contract phù hợp; HTTP verb khớp action.
- [ ] Form động không double-bind; plugin init sau khi DOM được inject.
- [ ] Bootstrap/template trước CSS custom; không nhúng trùng library.
- [ ] User text được encode khi render HTML; mutation có security/anti-forgery phù hợp.
- [ ] AJAX tay dùng helper error chung; không tạo error flow riêng.
- [ ] C# sửa xong `dotnet build` pass; browser console/network không có lỗi mới.
- [ ] Test đúng luồng feature vừa sửa: load/add/edit/delete/change-status/filter tùy task.
- [ ] File UTF-8, tiếng Việt đúng, không phát sinh mojibake.

Checklist này chỉ là bước chốt. Khi review sâu phải quay về đúng phần chuyên môn trong handbook, không lặp toàn bộ quy chuẩn ở cuối file.

---

# PHẦN XXIX — QUICK REFERENCE

## 140. KHI CẦN LẤY JSON

```javascript
UseGetData({ urlApi, paramObj }, function (res) {
    _listData = res.data ?? [];
    RenderData();
});
```

## 141. KHI CẦN MỞ MODAL PARTIAL

```javascript
UseGetModal({ urlApi, paramObj, btnLaddaElm: elm }, function () {
    InitPlugin();
    InitSubmit();
});
```

## 142. KHI CẦN MỞ PANEL

```javascript
UseGetPanel({ urlApi, paramObj, btnLaddaElm: elm }, InitPanel);
```

## 143. KHI CẦN SUBMIT FORM

```javascript
UseSubmit({
    formElm: this,
    formDataObj: new FormData(this),
    urlApi
}, AfterSaved);
```

## 144. KHI CẦN XÓA

```javascript
UseDelete({
    urlApi,
    paramObj: { id }
}, ReloadData);
```

## 145. KHI CẦN UPDATE STATUS BẰNG PUT

```javascript
UseChangeStatus({
    urlApi,
    paramObj: { id, status },
    confirmTitle: 'Cập nhật trạng thái?'
}, ReloadData);
```

## 146. KHI CẦN FORMAT/VALIDATE/ERROR

Tìm trước trong:

```text
wwwroot/core/js/utility_lib.js
```

Các nhóm cần nhớ:

```text
CheckResponseIsSuccess
GetAjaxErrorResponse
LogAjaxError
ShowToastNoti
CheckValidationUnobtrusive
DataTable render.text / DOM .text() / textContent
ShowHidePanel / BackToTable*
ShowOverlay / HideOverlay
FormatDecimalRound
DateToYYYYMMDD
GetFakeId
CKEditor helpers
```

## 147. KHI CẦN API MỚI

```text
API thật
→ thêm method IS_*/S_*
→ Controller gọi service
→ JS gọi Controller
```

Không:

```text
API mới
→ sửa CallBaseApi
```

## 148. KHI CẦN UI MỚI

```text
Bootstrap 5
→ template component đang có
→ layout.css reusable
→ page.css
```

## 149. KHI CẦN THƯ VIỆN MỚI

```text
core/lib + assets + shared partial
→ kiểm tra đã có chưa
→ kiểm tra version
→ chỉ nhúng page-specific nếu cần
→ không sửa vendor
```

---

## 150. FILTER NULLABLE CỦA API DANH SÁCH

UI/BFF phải giữ nguyên ý nghĩa filter nullable của backend: chỉ truyền giá trị khi người dùng hoặc nghiệp vụ thực sự chọn filter; không tự ép scope theo phiên đăng nhập.

- Không tạo claim, field model, biến Controller hoặc tham số Service `isBod` cho API danh sách.
- Không thêm `currentAccountId` vào API list chỉ để giới hạn dữ liệu theo người đăng nhập.
- Không truyền `_departmentId` hoặc `_accountId` thay cho filter đang là `null`.
- Khi `departmentId`, `accountId`, `memberAccountId` hoặc filter đối tượng giao việc không được truyền, Service BFF giữ `null` để backend tải toàn bộ dữ liệu phù hợp với các filter còn lại.
- Quyền truy cập màn hình/API vẫn dùng `[Authorize]` và permission hiện có; không trộn logic phân quyền vào giá trị filter.

Pattern controller:

```csharp
var response = await _s_Project.GetListByFullParam(
    _accessToken,
    customerId,
    priority,
    status,
    departmentId,
    memberAccountId);
```

Pattern service:

```csharp
Dictionary<string, dynamic> dictPars = new()
{
    ["departmentId"] = departmentId,
    ["memberAccountId"] = memberAccountId
};
```

---

---

## 151. HIỆU NĂNG LÀM VIỆC VÀ TOKEN

- Chỉ đọc section, file và diff liên quan trực tiếp; không quét hoặc đọc lại dữ liệu đã biết.
- Task đơn giản không cần kế hoạch; task lớn chỉ nêu kế hoạch ngắn một lần.
- Giới hạn output tool đúng phạm vi; ưu tiên tìm heading, rg, diff hẹp và test mục tiêu.
- Trả lời ngắn theo thứ tự: kết quả, nguyên nhân, kiểm chứng, tồn đọng; không lặp yêu cầu, kế hoạch, diff hoặc code.
- Tối ưu token không được làm giảm độ đúng: vẫn phải đọc contract thật, rà ảnh hưởng và test theo rủi ro.

## 152. MÀU BADGE TRẠNG THÁI WORKFLOW (CHUẨN HÓA TOÀN HỆ THỐNG)

Áp dụng cho mọi badge trạng thái kiểu workflow tuần tự (Mới → Đang xử lý → Hoàn thành), KHÔNG áp dụng cho toggle nhị phân (Hoạt động/Ngừng hoạt động dùng `bg-success`/`bg-secondary` như hiện tại — giữ nguyên).

Quy tắc màu theo vị trí trong luồng:
- Bước đầu (Mới/Nháp/Chưa bắt đầu/Chưa nhận...) → `bg-secondary` (xám).
- (Các) bước giữa (Đang xử lý/Đang làm/Đang thực hiện/Chờ duyệt/Đã ghi nhận...) → `bg-warning text-dark` (vàng).
- Bước cuối cùng thành công của đúng luồng đó (Hoàn thành/Đã xử lý/Đã duyệt...) → `bg-success` (xanh lá).
- Hủy/Từ chối/Lỗi/Bị chặn (nhánh ngoại lệ, không phải bước tuần tự) → giữ `bg-danger` hoặc `bg-dark`, không bắt buộc theo 3 màu trên.

Không dùng `bg-primary`/`bg-info` cho trạng thái workflow tuần tự (chỉ 3 màu xám/vàng/xanh + ngoại lệ hủy/lỗi ở trên) để toàn hệ thống đọc badge trạng thái nhất quán bằng mắt, không cần đọc chữ.

Module đã áp dụng chuẩn này: Contact (Hòm thư đề xuất), ProjectPhase, ProjectContract, ProjectPayment, DailyWork, AccountOvertime, Workroom (`EN_WORK_ITEM_STATUS`, `EN_WORK_ITEM_RECEIVE_STATUS`), Project (`PROJECT_STATUS_LABEL`, chỉ bước "Đang triển khai"), ProjectTask (`PROJECT_TASK_STATUS_BADGE_CLASS`, chỉ bước "Đang làm"). Các trạng thái hành chính hậu-hoàn-thành không thuộc 3 bước chính (VD: "Bảo hành", "Đã đóng", "Đã thanh toán" của Project/ProjectPayment) không bắt buộc theo quy tắc này vì không phải bước giữa/cuối của luồng 3 bước gốc.

Khi thêm module có workflow trạng thái mới: tra đúng section này trước khi tự chọn màu badge.

## 153. KHÔNG DÙNG MÀU/STYLE BADGE TRẠNG THÁI CHO DỮ LIỆU KHÔNG PHẢI TRẠNG THÁI

Bảng màu ở mục 152 (`bg-secondary`/`bg-warning`/`bg-success` + ngoại lệ `bg-danger`/`bg-dark`) chỉ dành cho đúng 1 cột/nhãn thể hiện trạng thái workflow của bản ghi đó. Không tái dùng đúng màu/y hệt style đó cho dữ liệu khác không phải trạng thái (đếm số, nhắc nhở, cảnh báo thiếu dữ liệu...) vì người dùng sẽ đọc nhầm thành một cột trạng thái.

Cụ thể:
- Cột/label KHÔNG phải trạng thái (số lượng, cảnh báo, nhắc việc...) không được style trùng bảng màu trạng thái ở mục 152, đặc biệt tránh `#dc3545`/`bg-danger` (đã gắn nghĩa Hủy/Lỗi/Bị chặn) và `#ffc107`/`bg-warning` (đã gắn nghĩa đang xử lý).
- Badge đếm số nhỏ dạng chấm tròn (`badge rounded-pill`) cạnh menu/tiêu đề (VD: `badge_nav_project`, `count_notification_unseen`) không thuộc phạm vi mục này vì không nằm trong cột trạng thái của bảng/lịch, không gây nhầm lẫn.
- Cảnh báo/nhắc nhở hiển thị dạng thẻ lớn (event lịch, banner, ô trong bảng...) phải dùng màu riêng ngoài bảng màu trạng thái (VD: cam `#fd7e14`) hoặc icon/chữ có màu thay vì nền đặc toàn khối.

Đã áp dụng: DailyWork calendar event "X nhân sự chưa báo cáo" dùng `#fd7e14` (cam) thay vì `#dc3545` (đỏ trùng trạng thái Hủy/Lỗi).

Khi thêm badge/thẻ màu mới cho dữ liệu không phải trạng thái: tra mục này trước, không tự lấy màu từ bảng mục 152.

---
# PHẦN XXX — KẾT LUẬN KIẾN TRÚC

Source này không hướng tới kiến trúc nhiều tầng phức tạp trong Web UI. Quy tắc cốt lõi cần nhớ là:

```text
View/Razor = khung HTML + partial
JS = luồng tương tác và render của màn
Hook/utility = hành vi UI/AJAX dùng chung
Controller = BFF mỏng
Service = nơi gọi API thật
Model = contract dữ liệu
Pages/Shared = layout/partial dùng chung
Libs = hạ tầng lõi
core/lib + compress + template vendor = không sửa trực tiếp
```

Và khi code một feature mới:

```text
Đọc sibling module
→ xác định đúng tầng
→ dùng helper/hook/library có sẵn
→ code ít lớp nhất nhưng vẫn rõ nghiệp vụ
→ Bootstrap/template trước CSS custom
→ kiểm tra HTTP contract
→ kiểm tra permission/security
→ build/test
→ rà UTF-8/mojibake
```

**Mục tiêu cuối cùng:** một developer hoặc AI mở bất kỳ module nào cũng có thể lần theo luồng từ View → JS → Controller → Service → API mà không phải đoán kiến trúc, đồng thời code mới nhìn vào phải có cảm giác “đã thuộc source này từ đầu”, không phải một phong cách được ghép từ project khác.

---

**Author: Phạm Tuấn**
