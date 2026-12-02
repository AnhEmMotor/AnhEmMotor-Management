import type { PageGuideConfig } from './types';

export const marketingGuides: Record<string, PageGuideConfig> = {
  '/Marketing/intro': {
    id: 'marketing-intro',
    title: 'Giới thiệu phân hệ Marketing & SEO',
    description:
      'Quản lý nội dung truyền thông, banner, bài viết, khách hàng tiềm năng (CRM), voucher khuyến mãi và tương tác khách hàng.',
    steps: [
      {
        title: 'Truy cập công cụ Marketing',
        items: [
          'Chọn chức năng tương ứng trên thanh menu: Phân tích, Banner, Bài viết, Khách hàng hoặc Voucher.',
        ],
      },
      {
        title: 'Theo dõi hiệu quả chiến dịch',
        items: [
          'Sử dụng Tổng quan Marketing và Phân tích người dùng để đo lường lượt truy cập và chuyển đổi.',
        ],
      },
    ],
  },
  '/Marketing/user-analytics': {
    id: 'marketing-user-analytics',
    title: 'Phân tích hành vi người dùng',
    description:
      'Theo dõi lượt truy cập website/ứng dụng, nguồn traffic, trang được xem nhiều và hành vi tương tác của khách hàng.',
    steps: [
      {
        title: 'Chọn khoảng thời gian phân tích',
        items: ['Lọc theo ngày, tuần hoặc tháng để xem xu hướng truy cập.'],
      },
      {
        title: 'Đọc biểu đồ hành vi',
        items: ['Theo dõi tỷ lệ chuyển đổi, thời gian ở lại trang và các sản phẩm được quan tâm nhất.'],
      },
    ],
  },
  '/Marketing/dashboard': {
    id: 'marketing-dashboard',
    title: 'Tổng quan Marketing',
    description:
      'Tổng hợp các chỉ số chiến dịch Marketing: số lượng lead mới, voucher đã sử dụng, bình luận và lịch hẹn.',
    steps: [
      {
        title: 'Theo dõi KPI Marketing',
        items: ['Kiểm tra số lượng khách hàng tiềm năng mới và tỷ lệ chuyển đổi thành đơn hàng.'],
      },
      {
        title: 'Giám sát tương tác',
        items: ['Theo dõi nhanh phản hồi, liên hệ mới và mức độ hiệu quả của các chương trình khuyến mãi.'],
      },
    ],
  },
  '/Marketing/banner': {
    id: 'marketing-banner',
    title: 'Quản lý Banner quảng cáo',
    description:
      'Tạo, sắp xếp thứ tự hiển thị và bật/tắt các banner quảng cáo trên trang chủ và ứng dụng khách hàng.',
    steps: [
      {
        title: 'Thêm mới banner',
        items: ['Nhấn Thêm banner, tải lên hình ảnh đúng kích thước khuyến nghị và gắn đường dẫn đích.'],
      },
      {
        title: 'Quản lý hiển thị',
        items: ['Bật/tắt trạng thái hiển thị hoặc chỉnh sửa thứ tự ưu tiên của banner.'],
      },
    ],
  },
  '/Marketing/article': {
    id: 'marketing-article',
    title: 'Quản lý bài viết & tin tức',
    description:
      'Quản lý toàn bộ bài viết tin tức, cẩm nang xe, thông báo khuyến mãi và tối ưu SEO.',
    steps: [
      {
        title: 'Tìm kiếm & lọc bài viết',
        items: ['Tìm theo tiêu đề, chuyên mục hoặc trạng thái (Đã đăng / Bản nháp).'],
      },
      {
        title: 'Đăng bài mới hoặc chỉnh sửa',
        items: ['Nhấn Đăng bài viết để mở trình soạn thảo, hoặc chọn Sửa trên bài viết có sẵn.'],
      },
    ],
  },
  '/Marketing/article/publish': {
    id: 'marketing-article-publish',
    title: 'Đăng bài viết mới',
    description: 'Soạn thảo nội dung bài viết, chèn hình ảnh, cấu hình thẻ SEO và xuất bản lên hệ thống.',
    steps: [
      {
        title: 'Nhập tiêu đề & nội dung',
        items: ['Điền tiêu đề, mô tả ngắn, chọn ảnh đại diện và soạn thảo nội dung chi tiết.'],
      },
      {
        title: 'Cấu hình SEO & Xuất bản',
        items: ['Điền từ khóa/meta SEO (nếu cần) và nhấn Xuất bản hoặc Lưu nháp.'],
      },
    ],
  },
  '/Marketing/article/publish/:id': {
    id: 'marketing-article-edit',
    title: 'Chỉnh sửa bài viết',
    description: 'Cập nhật nội dung, hình ảnh, chuyên mục hoặc trạng thái hiển thị của bài viết.',
    steps: [
      {
        title: 'Cập nhật thông tin',
        items: ['Chỉnh sửa tiêu đề, nội dung hoặc ảnh bìa theo nhu cầu.'],
      },
      {
        title: 'Lưu thay đổi',
        items: ['Nhấn Lưu / Cập nhật để áp dụng thay đổi ngay lên website.'],
      },
    ],
  },
  '/Marketing/article/detail/:id': {
    id: 'marketing-article-detail',
    title: 'Chi tiết bài viết',
    description: 'Xem trước nội dung bài viết hoàn chỉnh và thông tin SEO, lượt xem.',
    steps: [
      {
        title: 'Kiểm tra hiển thị',
        items: ['Rà soát bố cục, hình ảnh và chính tả trước khi chia sẻ bài viết.'],
      },
    ],
  },
  '/Marketing/comment': {
    id: 'marketing-comment',
    title: 'Quản lý bình luận & đánh giá',
    description: 'Kiểm duyệt, phản hồi hoặc ẩn các bình luận, đánh giá của khách hàng trên sản phẩm và bài viết.',
    steps: [
      {
        title: 'Lọc bình luận cần xử lý',
        items: ['Lọc theo trạng thái Chờ duyệt, Đã duyệt hoặc Đã ẩn.'],
      },
      {
        title: 'Duyệt & phản hồi',
        items: ['Nhấn Duyệt để hiển thị công khai hoặc Trả lời trực tiếp thắc mắc của khách hàng.'],
      },
    ],
  },
  '/Marketing/contact': {
    id: 'marketing-contact',
    title: 'Quản lý liên hệ khách hàng',
    description: 'Tiếp nhận và xử lý các form liên hệ, yêu cầu tư vấn gửi từ website.',
    steps: [
      {
        title: 'Theo dõi yêu cầu mới',
        items: ['Kiểm tra danh sách liên hệ chưa xử lý và thông tin SĐT/Email khách hàng.'],
      },
      {
        title: 'Cập nhật trạng thái chăm sóc',
        items: ['Đánh dấu Đã liên hệ và ghi chú kết quả tư vấn sau khi trao đổi với khách.'],
      },
    ],
  },
  '/Marketing/customer': {
    id: 'marketing-customer',
    title: 'Quản lý khách hàng',
    description: 'Lưu trữ và quản lý danh sách khách hàng tập trung, thông tin liên hệ và lịch sử giao dịch.',
    steps: [
      {
        title: 'Tra cứu khách hàng',
        items: ['Tìm kiếm nhanh theo họ tên, số điện thoại hoặc email.'],
      },
      {
        title: 'Thêm mới hoặc cập nhật',
        items: ['Nhấn Thêm khách hàng để tạo mới hoặc mở hồ sơ chi tiết để xem lịch sử mua hàng.'],
      },
    ],
  },
  '/Marketing/customer/potential': {
    id: 'marketing-customer-potential',
    title: 'Khách hàng tiềm năng (Leads)',
    description: 'Quản lý phễu khách hàng tiềm năng, phân bổ nhân viên tư vấn và theo dõi tỷ lệ chốt đơn.',
    steps: [
      {
        title: 'Lọc & phân loại Lead',
        items: ['Theo dõi lead theo nguồn đến, mức độ quan tâm và trạng thái chăm sóc.'],
      },
      {
        title: 'Cập nhật tiến trình tư vấn',
        items: ['Mở chi tiết lead để ghi nhận lịch sử gọi điện, hẹn xem xe hoặc chuyển thành khách hàng chính thức.'],
      },
    ],
  },
  '/Marketing/customer/profile': {
    id: 'marketing-customer-profile',
    title: 'Hồ sơ khách hàng',
    description: 'Xem bức tranh 360 độ về khách hàng: thông tin cá nhân, xe đang sở hữu và lịch sử tương tác.',
    steps: [
      {
        title: 'Chọn khách hàng cần xem',
        items: ['Tìm kiếm khách hàng để mở hồ sơ chi tiết.'],
      },
    ],
  },
  '/Marketing/customer/profile/:leadId': {
    id: 'marketing-customer-profile-detail',
    title: 'Chi tiết hồ sơ khách hàng',
    description: 'Theo dõi toàn bộ lịch sử mua hàng, bảo dưỡng, ghi chú chăm sóc và tài sản xe của khách hàng.',
    steps: [
      {
        title: 'Kiểm tra lịch sử tương tác',
        items: ['Xem dòng thời gian các lần mua xe, làm dịch vụ và ghi chú của nhân viên CSKH.'],
      },
    ],
  },
  '/Marketing/customer/asset': {
    id: 'marketing-customer-asset',
    title: 'Tài sản / Xe của khách hàng',
    description: 'Quản lý danh sách xe khách hàng đã mua hoặc đăng ký bảo dưỡng (biển số, số khung, số máy).',
    steps: [
      {
        title: 'Tra cứu theo biển số / số khung',
        items: ['Tìm kiếm thông tin xe để phục vụ nhắc lịch bảo dưỡng định kỳ hoặc bảo hành.'],
      },
    ],
  },
  '/Marketing/customer/care': {
    id: 'marketing-customer-care',
    title: 'Chăm sóc khách hàng',
    description: 'Lập kế hoạch và ghi nhận hoạt động chăm sóc khách hàng sau bán hàng, nhắc lịch bảo dưỡng.',
    steps: [
      {
        title: 'Xem danh sách cần chăm sóc',
        items: ['Lọc các khách hàng đến hạn nhắc bảo dưỡng, sinh nhật hoặc khảo sát hài lòng.'],
      },
      {
        title: 'Ghi nhận kết quả chăm sóc',
        items: ['Cập nhật trạng thái đã gọi/gửi tin và nội dung phản hồi của khách hàng.'],
      },
    ],
  },
  '/Marketing/customer/voucher': {
    id: 'marketing-customer-voucher',
    title: 'Quản lý Voucher & Khuyến mãi',
    description: 'Tạo và quản lý mã giảm giá, chương trình ưu đãi cho khách hàng mua xe hoặc làm dịch vụ.',
    steps: [
      {
        title: 'Theo dõi danh sách Voucher',
        items: ['Kiểm tra mã voucher, mức giảm, số lượng đã dùng và thời hạn áp dụng.'],
      },
      {
        title: 'Tạo Voucher mới',
        items: ['Nhấn Tạo Voucher để thiết lập mã ưu đãi mới hoặc ngừng kích hoạt mã cũ.'],
      },
    ],
  },
  '/Marketing/customer/voucher/save': {
    id: 'marketing-customer-voucher-save',
    title: 'Tạo / Chỉnh sửa Voucher',
    description: 'Cấu hình thông tin mã khuyến mãi: loại giảm giá (% hoặc tiền mặt), điều kiện áp dụng và thời gian hiệu lực.',
    steps: [
      {
        title: 'Nhập thông tin Voucher',
        items: ['Điền mã voucher, giá trị giảm, đơn tối thiểu và số lượt sử dụng tối đa.'],
      },
      {
        title: 'Lưu & phát hành',
        items: ['Chọn khoảng thời gian áp dụng và nhấn Lưu để kích hoạt voucher.'],
      },
    ],
  },
  '/Marketing/customer/voucher/detail/:id': {
    id: 'marketing-customer-voucher-detail',
    title: 'Chi tiết Voucher',
    description: 'Xem thông số cấu hình và lịch sử lượt sử dụng của mã khuyến mãi.',
    steps: [
      {
        title: 'Kiểm tra hiệu quả sử dụng',
        items: ['Xem số lượt đã áp dụng và danh sách đơn hàng sử dụng voucher này.'],
      },
    ],
  },
  '/Marketing/customer/store-chat': {
    id: 'marketing-store-chat',
    title: 'Tư vấn & Chat cửa hàng',
    description: 'Kênh chat trực tuyến giúp nhân viên tư vấn phản hồi nhanh tin nhắn của khách hàng.',
    steps: [
      {
        title: 'Chọn hội thoại',
        items: ['Chọn khách hàng ở danh sách bên trái để xem nội dung tin nhắn.'],
      },
      {
        title: 'Phản hồi & đính kèm thông tin',
        items: ['Nhập nội dung tư vấn, gửi hình ảnh xe/báo giá trực tiếp trong khung chat.'],
      },
    ],
  },
  '/Marketing/booking': {
    id: 'marketing-booking',
    title: 'Quản lý lịch đặt hẹn (Marketing)',
    description: 'Theo dõi và điều phối các lịch hẹn xem xe, lái thử hoặc bảo dưỡng từ chiến dịch Marketing.',
    steps: [
      {
        title: 'Kiểm tra lịch hẹn mới',
        items: ['Lọc theo ngày hẹn và trạng thái xác nhận để phân bổ nhân viên tiếp đón.'],
      },
    ],
  },
};
