import type { PageGuideConfig } from './types';

export const accountantGuides: Record<string, PageGuideConfig> = {
  '/Accountant/intro': {
    id: 'accountant-intro',
    title: 'Giới thiệu phân hệ Kế toán, Lương & Thuế',
    description:
      'Trang chào mừng và điều hướng nhanh vào các báo cáo tài chính, công nợ, tồn kho và tiền lương nhân sự.',
    steps: [
      {
        title: 'Chọn nghiệp vụ trên thanh menu',
        items: [
          'Sử dụng menu bên trái để mở các báo cáo tài chính, công nợ, tồn kho hoặc bảng lương.',
          'Các báo cáo được đồng bộ dữ liệu theo thời gian thực từ các phân hệ Bán hàng, Kho và Xưởng.',
        ],
      },
      {
        title: 'Theo dõi số liệu định kỳ',
        items: [
          'Chọn kỳ báo cáo (Ngày / Tháng / Năm / Tùy chỉnh) ở từng màn hình báo cáo.',
          'Xuất Excel khi cần đối chiếu sổ sách kế toán hoặc lưu trữ.',
        ],
      },
    ],
  },
  '/Accountant/executive-dashboard': {
    id: 'accountant-executive-dashboard',
    title: 'Tổng quan điều hành (Kế toán)',
    description:
      'Cung cấp bức tranh tài chính tổng hợp: doanh thu, lợi nhuận, tồn kho, công nợ quá hạn và hiệu suất kinh doanh.',
    steps: [
      {
        title: 'Chọn kỳ phân tích',
        items: [
          'Sử dụng bộ lọc Hôm nay, Tháng này, Năm nay hoặc khoảng ngày tùy chỉnh ở đầu trang.',
        ],
      },
      {
        title: 'Đọc thẻ KPI & biểu đồ',
        items: [
          'Theo dõi tổng doanh thu, lợi nhuận gộp và tỷ lệ tăng trưởng so với kỳ trước.',
          'Xem biểu đồ doanh thu theo ngày và cơ cấu doanh thu theo thương hiệu.',
        ],
      },
      {
        title: 'Kiểm tra cảnh báo vận hành',
        items: [
          'Chú ý các chỉ số đơn quá hạn, tồn kho thấp, hết hàng hoặc công nợ quá hạn để xử lý kịp thời.',
        ],
      },
    ],
    notes: ['Nhấn nút Xuất Excel ở góc phải tiêu đề trang để tải toàn bộ số liệu tổng quan.'],
  },
  '/Accountant/financial': {
    id: 'accountant-financial',
    title: 'Báo cáo tài chính',
    description:
      'Theo dõi dòng tiền thu - chi, doanh thu thuần, giá vốn, lợi nhuận gộp và cân đối tài chính theo kỳ.',
    steps: [
      {
        title: 'Lọc theo kỳ kế toán',
        items: ['Chọn khoảng thời gian hoặc tháng/năm cần xem báo cáo tài chính.'],
      },
      {
        title: 'Đối chiếu doanh thu & chi phí',
        items: [
          'Kiểm tra bảng chi tiết doanh thu bán xe, phụ tùng, dịch vụ và các khoản chi phí phát sinh.',
          'Theo dõi biên lợi nhuận theo từng nhóm nguồn thu.',
        ],
      },
      {
        title: 'Xuất báo cáo đối soát',
        items: ['Sử dụng chức năng Xuất Excel để lưu trữ chứng từ hoặc gửi ban giám đốc.'],
      },
    ],
  },
  '/Accountant/financing': {
    id: 'accountant-financing',
    title: 'Báo cáo trả góp',
    description:
      'Quản lý và theo dõi các hợp đồng mua xe trả góp, lịch thanh toán, nợ gốc còn lại và các khoản trễ hạn.',
    steps: [
      {
        title: 'Theo dõi danh sách hồ sơ trả góp',
        items: ['Lọc theo trạng thái đang trả, hoàn tất hoặc trễ hạn.'],
      },
      {
        title: 'Kiểm tra lịch thu tiền',
        items: ['Đối chiếu các kỳ đến hạn thanh toán để nhắc nợ khách hàng đúng thời gian.'],
      },
    ],
  },
  '/Accountant/inventory': {
    id: 'accountant-inventory',
    title: 'Báo cáo tồn kho (Kế toán)',
    description:
      'Đánh giá giá trị hàng tồn kho theo giá vốn, số lượng xe và phụ tùng tại các kho để phục vụ kiểm toán.',
    steps: [
      {
        title: 'Lọc dữ liệu tồn kho',
        items: ['Lọc theo loại sản phẩm, thương hiệu hoặc trạng thái tồn kho (sắp hết, tồn cao).'],
      },
      {
        title: 'Đối chiếu giá trị tồn',
        items: ['Kiểm tra số lượng tồn thực tế, đơn giá vốn bình quân và tổng giá trị tồn kho.'],
      },
    ],
  },
  '/Accountant/workshop': {
    id: 'accountant-workshop',
    title: 'Báo cáo xưởng dịch vụ (Kế toán)',
    description:
      'Tổng hợp doanh thu sửa chữa, bảo dưỡng, vật tư tiêu hao và chi phí nhân công tại xưởng dịch vụ.',
    steps: [
      {
        title: 'Chọn khoảng thời gian thống kê',
        items: ['Lọc theo ngày, tháng hoặc quý để xem hiệu quả tài chính của xưởng.'],
      },
      {
        title: 'Phân tích doanh thu & vật tư',
        items: ['Đối chiếu tiền công thợ, tiền phụ tùng thay thế và tỷ lệ hoàn thành phiếu sửa chữa.'],
      },
    ],
  },
  '/Accountant/customer': {
    id: 'accountant-customer',
    title: 'Báo cáo khách hàng (Kế toán)',
    description:
      'Thống kê doanh thu theo nhóm khách hàng, tần suất mua hàng, công nợ và giá trị vòng đời khách hàng.',
    steps: [
      {
        title: 'Xem bảng xếp hạng khách hàng',
        items: ['Tìm kiếm hoặc sắp xếp khách hàng theo tổng giá trị mua hàng và số đơn hàng.'],
      },
      {
        title: 'Kiểm tra công nợ khách hàng',
        items: ['Theo dõi dư nợ hiện tại và lịch sử thanh toán của từng khách hàng.'],
      },
    ],
  },
  '/Accountant/hr-commission': {
    id: 'accountant-hr-commission',
    title: 'Báo cáo nhân sự & hoa hồng',
    description:
      'Tổng hợp doanh số cá nhân, chỉ tiêu KPI và mức hoa hồng được hưởng của từng nhân viên kinh doanh/kỹ thuật.',
    steps: [
      {
        title: 'Chọn kỳ tính hoa hồng',
        items: ['Chọn tháng cần đối soát doanh số và hoa hồng nhân sự.'],
      },
      {
        title: 'Đối chiếu tỷ lệ thưởng',
        items: ['Kiểm tra chi tiết số đơn hợp lệ, doanh số đạt được và tiền hoa hồng tạm tính.'],
      },
    ],
  },
  '/Accountant/payroll': {
    id: 'accountant-payroll',
    title: 'Tiền lương nhân sự',
    description:
      'Tính toán, kiểm tra và chốt bảng lương hàng tháng bao gồm lương cơ bản, phụ cấp, hoa hồng và khấu trừ.',
    steps: [
      {
        title: 'Chọn tháng lương & bộ phận',
        items: ['Lọc bảng lương theo tháng/năm hoặc phòng ban để kiểm tra.'],
      },
      {
        title: 'Rà soát chi tiết thu nhập',
        items: ['Xem từng khoản lương cứng, thưởng KPI, hoa hồng bán hàng và các khoản tạm ứng/khấu trừ.'],
      },
      {
        title: 'Chốt bảng lương',
        items: ['Xác nhận và duyệt bảng lương sau khi đã đối chiếu chính xác với bộ phận nhân sự.'],
      },
    ],
    notes: ['Kiểm tra kỹ ngày công và hoa hồng trước khi bấm chốt lương để tránh sai sót chi trả.'],
  },
  '/Accountant/contract': {
    id: 'accountant-contract',
    title: 'Báo cáo hợp đồng',
    description:
      'Theo dõi tổng hợp giá trị các hợp đồng mua bán, tiến độ thanh toán và trạng thái hiệu lực hợp đồng.',
    steps: [
      {
        title: 'Lọc hợp đồng theo trạng thái',
        items: ['Xem hợp đồng đang hiệu lực, sắp hết hạn hoặc đã thanh lý.'],
      },
      {
        title: 'Đối chiếu giá trị & thanh toán',
        items: ['Kiểm tra tổng giá trị hợp đồng, số tiền đã thu/chi và phần còn lại.'],
      },
    ],
  },
  '/Accountant/debt': {
    id: 'accountant-debt',
    title: 'Báo cáo công nợ',
    description:
      'Quản lý công nợ phải thu khách hàng và công nợ phải trả nhà cung cấp, hỗ trợ ghi nhận thanh toán.',
    steps: [
      {
        title: 'Xem danh sách công nợ',
        items: ['Lọc theo đối tượng (Khách hàng / Nhà cung cấp) và trạng thái quá hạn.'],
      },
      {
        title: 'Ghi nhận thanh toán công nợ',
        items: [
          'Chọn khoản nợ cần thanh toán, nhập số tiền và phương thức thanh toán để cập nhật số dư.',
        ],
      },
    ],
  },
  '/Accountant/invoice': {
    id: 'accountant-invoice',
    title: 'Thống kê hóa đơn',
    description:
      'Tra cứu, đối chiếu hóa đơn bán hàng và hóa đơn dịch vụ đã phát hành, kiểm tra trạng thái thuế VAT.',
    steps: [
      {
        title: 'Tìm kiếm & lọc hóa đơn',
        items: ['Tìm theo mã hóa đơn, khách hàng, khoảng ngày phát hành hoặc trạng thái thanh toán.'],
      },
      {
        title: 'Xem chi tiết & xuất dữ liệu',
        items: ['Mở chi tiết hóa đơn để kiểm tra các dòng hàng và tiền thuế, hoặc xuất danh sách ra Excel.'],
      },
    ],
  },
};
