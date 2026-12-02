import type { PageGuideConfig } from './types';

export const adminGuides: Record<string, PageGuideConfig> = {
  '/admin/dashboard/intro': {
    id: 'admin-intro',
    title: 'Giới thiệu phân hệ Ban Điều Hành',
    description:
      'Trung tâm quản trị dành cho Ban Giám Đốc để theo dõi toàn bộ hoạt động kinh doanh, nhân sự, hợp đồng và phân quyền.',
    steps: [
      {
        title: 'Truy cập nhanh các màn hình quản trị',
        items: [
          'Chọn các mục trên thanh menu bên trái để xem Dashboard, Bán hàng, Hợp đồng, Xưởng dịch vụ hoặc Nhân sự.',
        ],
      },
      {
        title: 'Giám sát chỉ số cốt lõi',
        items: [
          'Sử dụng các màn hình Dashboard và Báo cáo để nắm bắt doanh thu, lợi nhuận và cảnh báo vận hành.',
        ],
      },
    ],
  },
  '/admin/dashboard/console': {
    id: 'admin-dashboard-console',
    title: 'Bảng điều khiển tổng (Console)',
    description:
      'Hiển thị các chỉ số KPI cốt lõi, xu hướng doanh thu và tình trạng vận hành theo thời gian thực.',
    steps: [
      {
        title: 'Theo dõi thẻ KPI tổng quan',
        items: [
          'Xem nhanh doanh thu, số lượng xe bán ra, lượt khách và tiến độ mục tiêu.',
        ],
      },
      {
        title: 'Phân tích biểu đồ xu hướng',
        items: [
          'Di chuột vào biểu đồ để xem số liệu chi tiết theo từng ngày hoặc từng tháng.',
        ],
      },
    ],
  },
  '/admin/dashboard/analysis': {
    id: 'admin-dashboard-analysis',
    title: 'Phân tích dữ liệu (Analysis)',
    description:
      'Phân tích chuyên sâu cơ cấu doanh thu, hiệu suất kênh bán hàng và xu hướng tăng trưởng.',
    steps: [
      {
        title: 'Chọn bộ lọc thời gian',
        items: ['Điều chỉnh khoảng ngày hoặc kỳ báo cáo để so sánh dữ liệu cùng kỳ.'],
      },
      {
        title: 'Đọc biểu đồ phân tích',
        items: ['Theo dõi tỷ trọng đóng góp của từng dòng sản phẩm và chi nhánh.'],
      },
    ],
  },
  '/admin/dashboard/ecommerce': {
    id: 'admin-dashboard-ecommerce',
    title: 'Tổng quan bán hàng (E-commerce)',
    description:
      'Theo dõi doanh số bán hàng, sản phẩm bán chạy, đơn hàng mới và tỷ lệ chuyển đổi.',
    steps: [
      {
        title: 'Kiểm tra doanh số & đơn hàng',
        items: ['Xem tổng đơn hàng trong kỳ, giá trị trung bình đơn và top sản phẩm bán chạy.'],
      },
      {
        title: 'Theo dõi hoạt động gần đây',
        items: ['Xem danh sách đơn hàng mới phát sinh để điều phối xử lý kịp thời.'],
      },
    ],
  },
  '/sales/statistics': {
    id: 'sales-statistics',
    title: 'Thống kê bán hàng',
    description:
      'Tổng hợp số liệu bán hàng theo nhân viên, dòng xe, phụ tùng và phương thức thanh toán.',
    steps: [
      {
        title: 'Lọc dữ liệu thống kê',
        items: ['Chọn khoảng thời gian, chi nhánh hoặc nhân viên bán hàng cần xem.'],
      },
      {
        title: 'Đối chiếu kết quả',
        items: ['Xem biểu đồ doanh số và bảng xếp hạng sản phẩm/nhân viên đạt hiệu suất cao.'],
      },
    ],
  },
  '/sales/returns': {
    id: 'sales-returns',
    title: 'Quản lý trả hàng bán',
    description:
      'Theo dõi và xử lý các yêu cầu đổi trả hàng của khách hàng, kiểm tra lý do và hoàn tiền.',
    steps: [
      {
        title: 'Tra cứu phiếu trả hàng',
        items: ['Tìm kiếm theo mã phiếu, mã đơn hàng gốc hoặc trạng thái duyệt.'],
      },
      {
        title: 'Xử lý & duyệt yêu cầu',
        items: ['Mở chi tiết phiếu trả hàng để kiểm tra điều kiện đổi trả và xác nhận nhập lại kho.'],
      },
    ],
  },
  '/sales/invoices': {
    id: 'sales-invoices',
    title: 'Quản lý hóa đơn bán hàng',
    description:
      'Quản lý toàn bộ hóa đơn bán xe và phụ tùng, kiểm tra trạng thái thanh toán và xuất hóa đơn.',
    steps: [
      {
        title: 'Tìm kiếm & lọc hóa đơn',
        items: ['Lọc theo mã hóa đơn, tên khách hàng, ngày lập hoặc trạng thái thanh toán.'],
      },
      {
        title: 'Chỉnh sửa hoặc in hóa đơn',
        items: ['Nhấn vào hóa đơn để xem chi tiết, cập nhật thông tin hoặc in/xuất PDF.'],
      },
    ],
  },
  '/sales/invoices/:id/edit': {
    id: 'sales-invoice-edit',
    title: 'Chi tiết & Chỉnh sửa hóa đơn',
    description:
      'Cập nhật thông tin khách hàng, danh sách sản phẩm, chiết khấu và trạng thái thanh toán trên hóa đơn.',
    steps: [
      {
        title: 'Kiểm tra thông tin hóa đơn',
        items: ['Rà soát thông tin người mua, mã số thuế và các dòng sản phẩm.'],
      },
      {
        title: 'Lưu thay đổi',
        items: ['Chỉnh sửa các trường được phép và nhấn Lưu để cập nhật hệ thống.'],
      },
    ],
  },
  '/sales/sales-report': {
    id: 'sales-report',
    title: 'Báo cáo doanh số',
    description:
      'Xuất và phân tích báo cáo doanh thu bán hàng chi tiết theo từng ngày, tháng hoặc quý.',
    steps: [
      {
        title: 'Chọn kỳ báo cáo',
        items: ['Thiết lập khoảng ngày cần xuất báo cáo doanh số.'],
      },
      {
        title: 'Xuất file báo cáo',
        items: ['Kiểm tra số liệu trên bảng tổng hợp và nhấn Xuất Excel khi cần lưu trữ.'],
      },
    ],
  },
  '/contract/sales': {
    id: 'contract-sales',
    title: 'Hợp đồng bán hàng',
    description:
      'Quản lý danh sách hợp đồng mua bán xe/hàng hóa với khách hàng, theo dõi trạng thái ký và thanh toán.',
    steps: [
      {
        title: 'Tra cứu hợp đồng',
        items: ['Tìm kiếm theo số hợp đồng, tên khách hàng hoặc trạng thái hiệu lực.'],
      },
      {
        title: 'Xem trước & in hợp đồng',
        items: ['Chọn biểu tượng xem trước để kiểm tra mẫu hợp đồng chuẩn trước khi in hoặc xuất PDF.'],
      },
    ],
  },
  '/contract/sales/preview/:id?': {
    id: 'contract-sales-preview',
    title: 'Xem trước hợp đồng bán hàng',
    description:
      'Hiển thị bản xem trước đầy đủ của hợp đồng bán hàng theo mẫu chuẩn để kiểm tra và in ấn.',
    steps: [
      {
        title: 'Rà soát điều khoản & thông tin',
        items: ['Kiểm tra kỹ thông tin bên A, bên B, giá trị hợp đồng và điều khoản thanh toán.'],
      },
      {
        title: 'In hoặc xuất PDF',
        items: ['Sử dụng nút In / Tải PDF ở thanh công cụ phía trên để xuất bản hợp đồng hoàn chỉnh.'],
      },
    ],
  },
  '/contract/supplier': {
    id: 'contract-supplier',
    title: 'Hợp đồng nhà cung cấp',
    description:
      'Quản lý hợp đồng nhập hàng với các nhà cung cấp, theo dõi hạn mức công nợ và thời hạn hợp đồng.',
    steps: [
      {
        title: 'Tìm kiếm hợp đồng NCC',
        items: ['Lọc theo tên nhà cung cấp, mã hợp đồng hoặc trạng thái hiệu lực.'],
      },
      {
        title: 'Tạo mới hoặc xem chi tiết',
        items: ['Nhấn Thêm hợp đồng để tạo mới hoặc mở bản xem trước để đối chiếu điều khoản.'],
      },
    ],
  },
  '/contract/supplier/preview/:id?': {
    id: 'contract-supplier-preview',
    title: 'Xem trước hợp đồng nhà cung cấp',
    description:
      'Xem chi tiết văn bản hợp đồng nhà cung cấp theo định dạng in ấn chuẩn.',
    steps: [
      {
        title: 'Kiểm tra nội dung hợp đồng',
        items: ['Đối chiếu thông tin nhà cung cấp, danh mục hàng hóa và thời hạn hiệu lực.'],
      },
      {
        title: 'Xuất bản in',
        items: ['Nhấn In hợp đồng hoặc Tải xuống PDF để lưu hồ sơ.'],
      },
    ],
  },
  '/admin/service/service-dashboard': {
    id: 'admin-service-dashboard',
    title: 'Tổng quan xưởng dịch vụ (Admin)',
    description:
      'Giám sát lượng xe vào xưởng, doanh thu dịch vụ, tỷ lệ hoàn thành phiếu sửa chữa và hiệu suất kỹ thuật viên.',
    steps: [
      {
        title: 'Theo dõi chỉ số xưởng',
        items: ['Xem số lượt tiếp nhận xe, xe đang sửa chữa và doanh thu dịch vụ trong kỳ.'],
      },
      {
        title: 'Đánh giá hiệu suất',
        items: ['Kiểm tra biểu đồ công suất xưởng để điều phối nhân sự phù hợp.'],
      },
    ],
  },
  '/admin/service/repair-history': {
    id: 'admin-repair-history',
    title: 'Lịch sử sửa chữa',
    description:
      'Tra cứu toàn bộ lịch sử sửa chữa, bảo dưỡng xe của khách hàng tại xưởng dịch vụ.',
    steps: [
      {
        title: 'Tìm kiếm hồ sơ sửa chữa',
        items: ['Tìm theo biển số xe, số khung, tên khách hàng hoặc mã phiếu sửa chữa.'],
      },
      {
        title: 'Xem chi tiết hoặc tạo phiếu mới',
        items: ['Nhấn vào phiếu để xem hạng mục đã thay thế hoặc tạo mới phiếu ghi nhận lịch sử.'],
      },
    ],
  },
  '/admin/service/repair-history/create': {
    id: 'admin-repair-history-create',
    title: 'Tạo phiếu lịch sử sửa chữa',
    description:
      'Ghi nhận thông tin xe, hạng mục kiểm tra, phụ tùng thay thế và chi phí vào lịch sử sửa chữa.',
    steps: [
      {
        title: 'Nhập thông tin xe & khách hàng',
        items: ['Chọn khách hàng, biển số xe và số km hiện tại.'],
      },
      {
        title: 'Thêm hạng mục dịch vụ & phụ tùng',
        items: ['Chọn các công việc sửa chữa, phụ tùng sử dụng và nhấn Lưu để hoàn tất.'],
      },
    ],
  },
  '/admin/service/repair-history/repair/:id': {
    id: 'admin-repair-history-detail',
    title: 'Chi tiết phiếu sửa chữa',
    description:
      'Xem chi tiết quá trình sửa chữa, kỹ thuật viên thực hiện, vật tư tiêu hao và tổng thanh toán.',
    steps: [
      {
        title: 'Kiểm tra thông tin phiếu',
        items: ['Xem danh sách công việc, phụ tùng đã xuất và ghi chú kỹ thuật.'],
      },
    ],
  },
  '/admin/service/workshop-report': {
    id: 'admin-workshop-report',
    title: 'Báo cáo xưởng dịch vụ',
    description:
      'Thống kê doanh thu dịch vụ, lượng xe bảo dưỡng định kỳ và hiệu quả hoạt động xưởng.',
    steps: [
      {
        title: 'Chọn kỳ báo cáo',
        items: ['Lọc theo ngày, tháng hoặc quý để tổng hợp số liệu xưởng.'],
      },
      {
        title: 'Xuất báo cáo',
        items: ['Kiểm tra bảng số liệu chi tiết và xuất Excel khi cần báo cáo lãnh đạo.'],
      },
    ],
  },
  '/reporting/executive-dashboard': {
    id: 'reporting-executive-dashboard',
    title: 'Báo cáo Tổng quan điều hành',
    description: 'Bảng tổng hợp chỉ số điều hành cấp cao về doanh thu, lợi nhuận, kho và công nợ.',
    steps: [
      {
        title: 'Chọn khoảng thời gian',
        items: ['Dùng bộ lọc Hôm nay, Tháng này, Năm nay hoặc Tùy chỉnh ngày.'],
      },
      {
        title: 'Theo dõi KPI & biểu đồ',
        items: ['Đối chiếu tăng trưởng doanh thu, lợi nhuận và cảnh báo tồn kho/công nợ.'],
      },
    ],
  },
  '/reporting/sales': {
    id: 'reporting-sales',
    title: 'Báo cáo bán hàng',
    description: 'Phân tích chi tiết doanh thu bán xe, phụ tùng và hiệu suất bán hàng theo kỳ.',
    steps: [
      {
        title: 'Lọc theo thời gian',
        items: ['Chọn kỳ báo cáo cần phân tích doanh thu bán hàng.'],
      },
      {
        title: 'Xuất dữ liệu',
        items: ['Sử dụng nút Xuất Excel để tải bảng kê chi tiết.'],
      },
    ],
  },
  '/reporting/financial': {
    id: 'reporting-financial',
    title: 'Báo cáo tài chính',
    description: 'Theo dõi thu chi, lợi nhuận gộp và cân đối dòng tiền của doanh nghiệp.',
    steps: [
      {
        title: 'Chọn kỳ tài chính',
        items: ['Lọc theo tháng/năm hoặc khoảng ngày tùy chỉnh.'],
      },
      {
        title: 'Đối chiếu số liệu',
        items: ['Kiểm tra chi tiết các khoản thu, chi phí vận hành và lợi nhuận thuần.'],
      },
    ],
  },
  '/reporting/financing': {
    id: 'reporting-financing',
    title: 'Báo cáo trả góp',
    description: 'Theo dõi danh sách hợp đồng trả góp, tỷ lệ thu hồi vốn và các khoản quá hạn.',
    steps: [
      {
        title: 'Lọc hợp đồng trả góp',
        items: ['Xem theo trạng thái thanh toán và thời gian còn lại.'],
      },
    ],
  },
  '/reporting/inventory': {
    id: 'reporting-inventory',
    title: 'Báo cáo tồn kho',
    description: 'Theo dõi số lượng tồn kho, giá trị tồn và cảnh báo sản phẩm sắp hết hoặc tồn lâu.',
    steps: [
      {
        title: 'Kiểm tra tình trạng tồn',
        items: ['Lọc theo nhóm sản phẩm, thương hiệu hoặc ngưỡng tồn kho.'],
      },
    ],
  },
  '/reporting/workshop': {
    id: 'reporting-workshop',
    title: 'Báo cáo xưởng dịch vụ',
    description: 'Tổng hợp doanh thu sửa chữa, bảo dưỡng và chi phí vật tư xưởng.',
    steps: [
      {
        title: 'Xem số liệu theo kỳ',
        items: ['Chọn khoảng thời gian để xem lượt xe vào xưởng và doanh thu dịch vụ.'],
      },
    ],
  },
  '/reporting/customer': {
    id: 'reporting-customer',
    title: 'Báo cáo khách hàng',
    description: 'Phân tích tập khách hàng, tần suất quay lại và doanh thu đóng góp.',
    steps: [
      {
        title: 'Theo dõi phân khúc khách hàng',
        items: ['Xem số lượng khách hàng mới, khách quay lại và nhóm khách hàng chi tiêu cao.'],
      },
    ],
  },
  '/reporting/hr-commission': {
    id: 'reporting-hr-commission',
    title: 'Báo cáo nhân sự & hoa hồng',
    description: 'Theo dõi doanh số nhân viên và mức hoa hồng đạt được theo chính sách.',
    steps: [
      {
        title: 'Chọn tháng đối soát',
        items: ['Lọc theo nhân viên hoặc bộ phận để xem bảng tính hoa hồng chi tiết.'],
      },
    ],
  },
  '/hr/employee': {
    id: 'hr-employee',
    title: 'Quản lý nhân viên',
    description:
      'Quản lý hồ sơ nhân sự, chức vụ, phòng ban, thông tin liên hệ và trạng thái làm việc.',
    steps: [
      {
        title: 'Tra cứu nhân sự',
        items: ['Tìm kiếm theo tên, mã nhân viên, số điện thoại hoặc bộ phận công tác.'],
      },
      {
        title: 'Thêm mới hoặc cập nhật hồ sơ',
        items: [
          'Nhấn Thêm nhân viên để tạo hồ sơ mới, hoặc chọn Sửa để cập nhật thông tin, chức vụ.',
        ],
      },
    ],
    notes: ['Nhân viên nghỉ việc nên chuyển trạng thái Ngưng hoạt động thay vì xóa để giữ lịch sử đơn hàng.'],
  },
  '/hr/commission-policy': {
    id: 'hr-commission-policy',
    title: 'Chính sách hoa hồng',
    description:
      'Thiết lập các bậc tính hoa hồng bán hàng và dịch vụ theo doanh số hoặc nhóm sản phẩm.',
    steps: [
      {
        title: 'Xem danh sách chính sách',
        items: ['Kiểm tra các chính sách đang áp dụng và thời gian hiệu lực.'],
      },
      {
        title: 'Tạo hoặc chỉnh sửa chính sách',
        items: ['Nhấn Thêm mới để cấu hình tỷ lệ % hoặc mức thưởng cố định theo từng bậc KPI.'],
      },
    ],
  },
  '/hr/commission-policy/detail/:id?': {
    id: 'hr-commission-policy-detail',
    title: 'Chi tiết chính sách hoa hồng',
    description: 'Cấu hình chi tiết điều kiện áp dụng, bậc doanh số và tỷ lệ thưởng hoa hồng.',
    steps: [
      {
        title: 'Thiết lập quy tắc tính thưởng',
        items: ['Nhập tên chính sách, đối tượng áp dụng và các mốc doanh số tương ứng.'],
      },
      {
        title: 'Lưu cấu hình',
        items: ['Kiểm tra lại công thức và nhấn Lưu để áp dụng cho kỳ tính lương tiếp theo.'],
      },
    ],
  },
  '/hr/payroll': {
    id: 'hr-payroll',
    title: 'Bảng lương nhân sự',
    description:
      'Quản lý bảng lương hàng tháng cho toàn bộ nhân viên theo lương cơ bản, ngày công và hoa hồng.',
    steps: [
      {
        title: 'Chọn kỳ lương',
        items: ['Chọn tháng/năm cần lập hoặc kiểm tra bảng lương.'],
      },
      {
        title: 'Kiểm tra & duyệt lương',
        items: ['Đối chiếu các khoản cộng/trừ và xác nhận chốt bảng lương.'],
      },
    ],
  },
  '/hr/hr-report': {
    id: 'hr-report',
    title: 'Báo cáo nhân sự',
    description: 'Thống kê biến động nhân sự, cơ cấu phòng ban và quỹ lương theo thời gian.',
    steps: [
      {
        title: 'Xem tổng hợp nhân sự',
        items: ['Theo dõi tổng số nhân viên đang làm việc, tuyển mới và nghỉ việc trong kỳ.'],
      },
    ],
  },
  '/auth-manage/user': {
    id: 'auth-manage-user',
    title: 'Quản lý tài khoản người dùng',
    description:
      'Tạo tài khoản đăng nhập hệ thống, gán vai trò quyền hạn và quản lý trạng thái khóa/mở tài khoản.',
    steps: [
      {
        title: 'Tìm kiếm tài khoản',
        items: ['Lọc theo tên đăng nhập, email, vai trò hoặc trạng thái hoạt động.'],
      },
      {
        title: 'Thêm mới hoặc phân vai trò',
        items: [
          'Nhấn Thêm tài khoản, nhập thông tin và chọn nhóm vai trò phù hợp.',
          'Có thể khóa tạm thời hoặc đặt lại mật khẩu khi nhân viên quên mật khẩu.',
        ],
      },
    ],
    notes: ['Chỉ cấp quyền Admin/Quản lý cho đúng nhân sự phụ trách để đảm bảo an toàn dữ liệu.'],
  },
  '/auth-manage/role': {
    id: 'auth-manage-role',
    title: 'Quản lý vai trò & phân quyền',
    description:
      'Định nghĩa các nhóm vai trò (Role) và cấu hình chi tiết quyền Xem / Thêm / Sửa / Xóa cho từng phân hệ.',
    steps: [
      {
        title: 'Chọn vai trò cần cấu hình',
        items: ['Chọn vai trò trong danh sách hoặc nhấn Thêm vai trò mới.'],
      },
      {
        title: 'Tích chọn quyền hạn',
        items: [
          'Mở cây phân quyền theo từng phân hệ (Admin, Kho, Đơn hàng, Xưởng, Marketing, Kế toán) và tích chọn quyền phù hợp.',
          'Nhấn Lưu để cập nhật quyền ngay cho các tài khoản thuộc vai trò này.',
        ],
      },
    ],
  },
};
