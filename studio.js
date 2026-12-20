/*
 * 网站交互与岗位资料。
 * 改岗位介绍、项目顺序或标签时，搜索 profiles。
 * 换照片时优先修改 HTML 中的主图、缩略图和详情原图。
 * 本文件按语法格式化，保留现有交互和全部岗位配置。
 */
/* No network requests. All projects, media and interactions work over file://, too. */
(() => {
  'use strict';

  // 通用交互从这里开始。通常不需要改动；文字、项目次序和标签请先看下方 profiles。
  const q = (s, ctx = document) => ctx.querySelector(s),
    qa = (s, ctx = document) => Array.from(ctx.querySelectorAll(s));
  const root = document.documentElement,
    home = document.body.classList.contains('homepage');
  root.classList.add('js');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const menu = q('.menu'),
    nav = q('.nav'),
    rail = q('.rail'),
    toc = q('.toc-button');
  function drawer(button, area, cls, value) {
    if (!button || !area) return;
    area.classList.toggle(cls, value);
    button.setAttribute('aria-expanded', String(value));
    if (button === menu) button.setAttribute('aria-label', value ? '收起导航' : '展开导航');
  }
  function close() {
    drawer(menu, nav, 'show', false);
    drawer(toc, rail, 'open', false);
  }
  menu.addEventListener('click', () => {
    const opening = !nav.classList.contains('show');
    close();
    drawer(menu, nav, 'show', opening);
  });
  toc?.addEventListener('click', () => {
    const opening = !rail.classList.contains('open');
    close();
    drawer(toc, rail, 'open', opening);
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('a') || !e.target.closest('.menu, .rail, .nav')) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (nav.classList.contains('show')) menu.focus();
      if (rail?.classList.contains('open')) toc.focus();
      close();
    }
  });
  const theme = q('.theme');
  function applyTheme() {
    const light = root.dataset.theme === 'light';
    document.querySelector('meta[name=theme-color]').content = light ? '#f7f9f9' : '#0a1017';
    theme.setAttribute('aria-label', light ? '切换为深色主题' : '切换为浅色主题');
  }
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try {
      localStorage.setItem('yc-light', String(root.dataset.theme === 'light'));
    } catch {}
    applyTheme();
  });
  applyTheme();
  /* A role changes the entry point and reading order. Each project stays accessible. */

  // 【最常修改】岗位资料。all 为默认展示，其余键名对应首页 data-role-choice 和网址中的 role。
  const profiles = {
    // 全部。默认简介和项目卡文字写在 index.html。
    all: { title: '全部', order: ['smi', 'fpga', 'road', 'vision'] },

    // 信号算法方向
    algorithm: {
      // 岗位名称。
      title: '信号算法',
      // 首页项目排列次序。使用 smi、vision、road、fpga 四个项目 ID。
      order: ['smi', 'vision', 'road', 'fpga'],

      // 切换到此方向后的首页个人介绍。
      bio: '我负责光学血压项目的算法开发。针对课题组初始方法在样机实测数据上的局限，改进信号处理与重建流程，开发连续心搏自注意力模型，并完成服务端集成。',

      // 岗位入口的大标题。
      headline: '从论文参考方法到面向实测数据的算法改进',

      // 每个步骤依次填写小标题、说明文字、项目ID#章节ID。
      steps: [
        [
          '最初的假设',
          '用理想频谱给实测频谱加权。但光程变化和脉搏波形之间隔着多个干涉周期。',
          'smi#algorithm',
        ],
        [
          '换模板做对照',
          '从实测数据建 6 条模板。每次排除当前记录自己的模板，固定前半段拟合结果，再检查后半段。',
          'smi#template-test',
        ],
        [
          '误差降了，还要查什么',
          '一条记录的误差从 0.891 降到 0.382，只有约 57% 的心搏合格。原来的标准要求 75%。',
          'smi#template-test',
        ],
      ],

      // 岗位项目卡。每项依次填写简介、用 | 分隔的标签。
      cards: {
        smi: [
          '针对论文初始方法在实测数据中的局限，改进相位处理与波形重建，开展模板对照实验，开发连续心搏自注意力模型 Beat-SA 并集成服务端推理。',
          '时频分析|相位重建|Beat-SA|Python',
        ],
        vision: [
          '以目标 ID 组织历史坐标，用 NumPy 分别拟合横纵位置，结合低速、减速与方向一致性判断调整预测。',
          'NumPy|轨迹拟合|ByteTrack',
        ],
      },

      // 详情页优先阅读的章节 ID。其余章节会自动接在后面。
      focus: {
        smi: ['work', 'algorithm', 'challenges', 'theory'],
        vision: ['implementation', 'overview'],
      },
    },

    // 全栈开发方向
    fullstack: {
      title: '全栈开发',
      order: ['smi', 'vision', 'fpga', 'road'],
      bio: '我负责「微光」App、网页版、后端和设备通信。一次波形上传涉及设备、接收服务和多个账号，我要保证结果晚到或重复到达时，记录仍归当时的使用者。',
      headline: '文件上传成功，App 为什么没有记录？',
      steps: [
        [
          '先确认收到了什么',
          '用采样率、时长和位宽算出 64 万字节，核对原始文件，再检查通道解析。',
          'smi#engineering',
        ],
        [
          '沿时间线找缺失的请求',
          '原方案要求 App 每次测量前完成绑定，通信异常会导致归属缺失，因此改为抢占式测量认领。',
          'smi#app',
        ],
        [
          '让两个账号交错操作',
          '模拟 A 的旧数据在 B 换绑后到达。检查 HTTP 409、数据库新增行数和历史记录归属。',
          'smi#claim-test',
        ],
      ],
      cards: {
        smi: [
          '负责 Vue 3 网页版、移动端与后端开发，将逐次测量绑定改为抢占式认领，并验证迟到、换绑和重复上传场景。',
          'Vue 3|H5|Express|MySQL',
        ],
        vision: [
          '在共享单车识别原型中，把参数调节、检测框和品牌计数放到一个界面，让队友能直接上传照片检查错例。',
          'Streamlit|Python|YOLOv8',
        ],
      },
      focus: {
        smi: ['app', 'workflow', 'challenges', 'engineering'],
        vision: ['journey', 'output'],
      },
    },

    // 机器人方向
    robotics: {
      title: '机器人',
      order: ['road', 'vision', 'smi', 'fpga'],
      bio: '我担任三人团队队长，主要改动集中在 ROS 通信接口与整车联调，连接 DeepStream-YOLO、U-Net、PID、行为决策及底盘驱动，打通 C++ 与 Python 节点间的消息传递。',
      headline: 'ROS 通信与整车闭环控制',
      steps: [
        [
          '双模型边缘推理',
          'U-Net 与 YOLO 分别完成车道感知和目标检测，我重点适配推理结果与 ROS 控制链路的接口。',
          'road#training',
        ],
        [
          'ROS 与 PID 控制',
          '将视觉偏差送入 PID，将目标检测和深度数据送入策略节点，统一生成底盘运动指令。',
          'road#ros-interfaces',
        ],
        [
          '实车联调与系统优化',
          '逐级核对感知、ROS 消息、PID 输出、赛段动作与底盘响应，减少缓存积压和不必要的计算。',
          'road#debug',
        ],
      ],
      cards: {
        road: [
          '三人团队队长，负责 ROS 通信接口开发及整车联调。基于 Jetson Nano 的已有双视觉框架，打通 DeepStream C++ 发布端与 Python 决策节点，连接巡线偏差、PID 指令及底盘控制，验证跨节点消息流与状态反馈。',
          'ROS|C++ / Python|Jetson Nano|DeepStream|TensorRT|PID',
        ],
        vision: [
          '从单相机视频中提取目标位置，逐帧回放定位遮挡后的 ID 切换和运动突变造成的外推偏移。',
          'OpenCV|ByteTrack|运动预测',
        ],
      },
      focus: {
        road: ['contribution', 'implementation', 'training', 'lane-algorithm', 'debug'],
        vision: ['photos', 'implementation'],
      },
    },

    // FPGA 方向
    fpga: {
      title: 'FPGA',
      order: ['fpga', 'smi', 'road', 'vision'],
      bio: '我与同学依据指导书独立完成 FPGA 计算器整机，从 RTL 架构、FSM、组合数据通路到外设驱动，并通过 Testbench、Vivado 实现和实板验证核对设计。',
      headline: '从 RTL 模块设计到 FPGA 实现与验证',
      steps: [
        [
          '建立模块与数据通路',
          '设计矩阵键盘、FSM、并行 BCD 转换、32 位 ALU 与八位显示，将按键事件、操作数和结果回写连接成完整 RTL 系统。',
          'fpga#architecture',
        ],
        [
          '逐模块验证 RTL',
          '用 Testbench 检查输入同步、单周期执行、数制转换、段码及连续运算，定位状态机优先级和符号回用问题。',
          'fpga#verification',
        ],
        [
          '实现与时序分析',
          '完成综合布线与 JTAG 下载，结合实板功能及 STA 报告区分功能正确性和建立时间约束，分析跨模块关键路径。',
          'fpga#debug',
        ],
      ],
      cards: {
        fpga: [
          '双人团队依据指导书独立完成整机 RTL，涵盖 FSM、32 位 ALU、两路 BCD 转换及键盘显示驱动，开展 Testbench 回归、Vivado 实现和实板验证。',
          'Verilog HDL|FSM|Testbench|Vivado|STA',
        ],
        smi: [
          '从采样时钟、数据位宽推算负载，核对单通道采样点与实际发送顺序，定位双通道帧头造成的解析错误。',
          'ADC|二进制帧|串口通信',
        ],
      },
      focus: {
        fpga: ['contribution', 'architecture', 'design-notes', 'verification', 'debug', 'vivado-evidence', 'board-demo', 'demo'],
        smi: ['engineering', 'challenges'],
      },
    },

    // 硬件方向
    hardware: {
      title: '硬件',
      order: ['smi', 'fpga', 'road', 'vision'],
      bio: '我参与光学采集样机的前端调试和板级联调。信号只有几毫伏时，我先用已知输入确认 ADC 和串口，再回到原板检查偏置和增益。',
      headline: '示波器上只有几毫伏，先动哪一级？',
      steps: [
        [
          '给采集通路一个已知输入',
          '用 1 kHz 正弦波检查 ADS8688 的量程和偏置，对照示波器与串口还原结果。',
          'smi#bench',
        ],
        [
          '在原板上验证改动',
          '飞线补隔直、调整增益。两次实测分别为 4.31 和约 52.0 mVpp，保留原始档位供对照。',
          'smi#bench',
        ],
        [
          '跟踪开机暂态',
          '减小电容会抬高高通截止频率。我保留低频响应，把准备时间从 1 秒调到 2 秒，再查首包超时。',
          'smi#challenges',
        ],
      ],
      cards: {
        smi: [
          '从运放、隔直到 ADC 逐级核对，结合板卡结构、示波器波形和实际采样量定位前端及通信问题。',
          'ADS8688|模拟前端|示波器|ESP32',
        ],
        fpga: [
          '对照实验箱连接、段码和扫描周期，排查 Testbench 与 RTL 对位选极性的不同假设，再检查实板显示。',
          '板级验证|矩阵键盘|动态扫描',
        ],
      },
      focus: {
        smi: ['bench', 'engineering', 'challenges', 'theory'],
        fpga: ['contribution', 'architecture', 'verification', 'vivado-evidence', 'debug', 'board-demo'],
      },
    },

    // 计算机视觉方向
    vision: {
      title: '计算机视觉',
      order: ['vision', 'road', 'smi', 'fpga'],
      bio: '2024 年入学时，我从运行 YOLO、Transformer 与 PyTorch 示例开始，逐步学习目标检测、跨帧关联与短期轨迹拟合，后来将视觉结果通过 ROS 接入小车控制系统。',
      headline: '从识别一张图，到让小车沿弯道行驶',
      steps: [
        [
          '读懂检测框',
          '用 PyTorch 跑模型，参与标注和训练。对着原图看置信度阈值怎样影响漏检和误检。',
          'vision#vision-2024',
        ],
        [
          '让目标跨帧连起来',
          '从共享单车计数到冰球追踪。用 OpenCV 回放遮挡前后几帧，先核对 ID，再检查预测线。',
          'vision#vision-2025',
        ],
        [
          '让结果参与控制',
          '在小车项目中重点开发 ROS 通信接口，将已有视觉推理和 PID、赛段控制、底盘执行连接起来。',
          'road#contribution',
        ],
      ],
      cards: {
        vision: [
          '入学初期的视觉实践：从 YOLOv8 检测与 ByteTrack 跨帧跟踪，到按 ID 管理历史坐标、拟合短期轨迹，并结合速度与方向一致性判断调整预测方法。检测 mAP50 为 0.855。',
          'PyTorch|YOLOv8|OpenCV|ByteTrack',
        ],
        road: [
          '主要负责视觉推理与整车控制之间的 ROS 通信适配，连接 U-Net、YOLO、TensorRT / DeepStream 与 Python 决策节点，并完成系统联调。',
          'U-Net|YOLO|TensorRT|DeepStream|ROS',
        ],
        smi: [
          '负责连续心搏自注意力血压估计实验的模型开发、输入组织与推理接口集成。',
          '自注意力|特征序列|Python',
        ],
      },
      focus: {
        vision: ['journey', 'photos', 'overview', 'implementation', 'output'],
        road: ['contribution', 'training', 'implementation', 'lane-algorithm', 'debug'],
        smi: ['algorithm', 'theory'],
      },
    },
  };

  // 项目 ID 到详情文件名的映射。改页面文件名时同步这里和 HTML 中的跳转链接。
  const routeMap = {
    smi: 'smi',
    road: 'road-recognition',
    vision: 'vision-tracking',
    fpga: 'fpga',
  };

  // 详情页文件名到项目 ID 的反向映射，保留 smi-engineering 旧入口。
  const routeNames = {
    ...Object.fromEntries(Object.entries(routeMap).map(([id, n]) => [n, id])),
    'smi-engineering': 'smi',
  };
  const params = new URLSearchParams(location.search),
    offline = !!window.cvBundle;
  let active = params.get('role') || root.dataset.defaultRole || 'all';
  if (!Object.hasOwn(profiles, active)) active = 'all';

  // 为内部链接保留岗位参数，便于发出同一岗位视角的网址。
  function roleHref(href, key) {
    const [page, hash] = href.split('#'),
      [base, search] = page.split('?');
    const pairs = new URLSearchParams(search || '');
    if (key === 'all' && (!offline || root.dataset.defaultRole === 'all')) pairs.delete('role');
    else pairs.set('role', key);
    const qs = pairs.toString();
    return base + (qs ? '?' + qs : '') + (hash ? '#' + hash : '');
  }

  // 步骤卡片使用 项目ID#章节ID 生成详情链接，章节 ID 必须在对应 HTML 里存在。
  function profileLink(target, key) {
    const [id, anchor] = target.split('#');
    return roleHref(
      (offline ? '?page=' + routeMap[id] : './' + routeMap[id] + '.html') +
        (anchor ? '#' + anchor : ''),
      key,
    );
  }
  const linksToPages = qa('a[href]')
    .filter((a) => /^(?:\.\/[\w-]+\.html|\?page=)/.test(a.getAttribute('href')))
    .map((a) => [a, a.getAttribute('href')]);
  const originalTitle = document.title,
    initialBio = q('.bio')?.textContent;
  const cards = qa('.project'),
    baseCards = Object.fromEntries(
      cards.map((c) => [
        c.id,
        [
          q('.project-info p', c).textContent,
          qa('.tags li', c)
            .map((i) => i.textContent)
            .join('|'),
        ],
      ]),
    );

  // 课程实践独立于项目排序；按岗位筛选，保留全部方向入口。
  const courseProfiles = {
    all: ['stm32','stm32-analog','c-game','electronics','circuits','data-structures','signals','em'],
    algorithm: ['signals','data-structures','stm32-analog','circuits'],
    fullstack: ['data-structures','c-game'],
    robotics: ['stm32','stm32-analog','data-structures','signals','c-game'],
    fpga: ['stm32','stm32-analog','electronics','circuits'],
    hardware: ['electronics','circuits','stm32-analog','stm32','em'],
    vision: ['data-structures','signals','c-game'],
  };
  function personalizeCourses(key) {
    const order = courseProfiles[key] || courseProfiles.all;
    const grid = q('#coursework .mini-grid');
    const summary = key === 'all' ? '全部课程实践与工程基础' : profiles[key].title + '方向 · 相关课程实践';
    const allLink = offline ? '?page=coursework&role=all' : './coursework.html';
    if (grid) {
      const items = qa('[data-course]', grid);
      items.forEach(a => { a.hidden = !order.includes(a.dataset.course); });
      order.forEach(id => { const a = items.find(a => a.dataset.course === id); if (a) grid.append(a); });
      const label = q('#course-filter-summary'), count = q('#course-count'), more = q('#course-all-home');
      if (label) label.textContent = summary;
      if (count) count.textContent = String(order.length).padStart(2, '0');
      if (more) { more.hidden = key === 'all'; more.href = allLink; }
    }
    const coursePage = q('#course-role-summary');
    if (!coursePage) return;
    // Direct links to a section remain readable even when outside the recommended subset.
    const chosen = Array.from(new Set([...order, ...courseProfiles.all.filter(id => location.hash === '#' + id)]));
    const reading = q('.reading'), toc = q('#page-toc-list');
    const sections = qa('.reading > .topic'), links = qa('#page-toc-list > a');
    sections.forEach(section => { section.hidden = !chosen.includes(section.id); });
    links.forEach(link => { link.hidden = !chosen.includes(link.hash.slice(1)); });
    chosen.forEach((id,i) => {
      const section = sections.find(s=>s.id===id), link=links.find(a=>a.hash==='#'+id);
      if (!section || !link) return;
      const num=String(i+1).padStart(2,'0');
      q('.seq',section).textContent=num; q('small',link).textContent=num;
      reading.insertBefore(section,q('.related',reading)); toc.append(link);
    });
    coursePage.textContent=summary; coursePage.hidden=false;
    const more=q('#course-all-link'); if(more){more.hidden=key==='all';more.href=allLink;}
  }

  // 根据所选岗位更新简介、项目次序、标签、详情目录和 PDF 链接。修改展示内容优先编辑 profiles。
  function personalize(key, manual = false) {
    const view = profiles[key],
      selected = key !== 'all';
    active = key;
    root.dataset.role = key;
    document.title = selected ? originalTitle + ' · ' + view.title : originalTitle;
    linksToPages.forEach(([a, link]) => a.setAttribute('href', roleHref(link, key)));
    personalizeCourses(key);

    // 简历文件名。默认 chen-yidan-resume.pdf，其余是 chen-yidan-resume-岗位键名.pdf；只替换同名 PDF 不用改代码。
    const pdf = 'chen-yidan-resume' + (selected ? '-' + key : '') + '.pdf';
    qa('[data-resume]').forEach((a) => {
      a.href = offline ? window.cvBundle.asset(pdf) : './assets/' + pdf;
      if (a.hasAttribute('download'))
        a.download = '陈一丹_' + (selected ? view.title : '电子信息工程') + '_简历.pdf';
      a.title = (selected ? view.title : '电子信息工程') + '方向简历';
    });
    if (!home) {
      if (!selected) return;
      const label = q('.case-role');
      label.hidden = false;
      label.textContent = '← ' + view.title + ' · 切换方向';
      const page = offline
        ? params.get('page')
        : location.pathname
            .split('/')
            .pop()
            .replace(/\.html$/, '');
      const project = routeNames[page],
        focus = Object.hasOwn(view.focus, project) ? view.focus[project] : null;
      const nextLink = q('.related .next');
      if (project && nextLink) {
        const next = view.order[view.order.indexOf(project) + 1];
        const titles = {
          smi: '脉迹知康',
          vision: '运动目标检测与轨迹预测',
          road: '城市道路识别小车',
          fpga: 'FPGA 多功能计算器',
        };
        nextLink.href = next
          ? profileLink(next, key)
          : roleHref(offline ? '?page=coursework' : './coursework.html', key);
        const caption = document.createElement('small'),
          title = document.createElement('span');
        caption.textContent = '接着看';
        title.textContent = next ? titles[next] : '课程实验';
        nextLink.replaceChildren(caption, title, ...qa('svg', nextLink));
      }
      if (focus) {
        const sections = qa('.reading > .topic'),
          navItems = qa('#page-toc-list > a');
        const order = Array.from(new Set([...focus, ...sections.map((s) => s.id)]));
        const reading = q('.reading'),
          tocLinks = q('#page-toc-list');
        const intro = view.cards[project];
        const productLink = project === 'smi' ? q('.case-intro .product-link') : null;
        if (intro) q('.case-intro p').textContent = intro[0];
        order.forEach((id, i) => {
          const section = sections.find((s) => s.id === id),
            link = navItems.find((a) => a.hash === '#' + id);
          if (!section || !link) return;
          const num = String(i + 1).padStart(2, '0');
          q('small', link).textContent = num;
          q('.seq', section).textContent = num;
          reading.insertBefore(section, q('.related', reading));
          tocLinks.append(link);
        });
        const actions = q('.case-intro .actions') || document.createElement('div');
        actions.className = 'actions';
        const btn = document.createElement('a');
        btn.className = 'btn primary';
        btn.href = '#' + focus[0];
        btn.textContent = '看' + q('#page-toc-list a').textContent.slice(2);
        actions.replaceChildren(...(productLink ? [productLink, btn] : [btn]));
        q('.case-intro').append(actions);
      }
      return;
    }
    q('.bio').textContent = view.bio || initialBio;
    q('.hero .status span:last-child').textContent = selected
      ? '北京 · ' + view.title + '实习'
      : '北京 · 寻找实习机会';
    qa('[data-role-choice]').forEach((el) =>
      el.setAttribute('aria-pressed', String(el.dataset.roleChoice === key)),
    );
    const story = q('#role-story');
    story.hidden = !selected;
    const give = q('#role-give');
    give.hidden = !selected || (!offline && location.protocol === 'file:');
    give.textContent = offline ? '保存此方向网页 ↓' : '复制方向链接';
    q('#role-note').textContent = '';
    if (selected) {
      q('.story-label').textContent =
        key === 'vision'
          ? '计算机视觉  /  2024 — 2026'
          : q('#' + view.order[0] + ' h3').textContent.trim() + '  /  ' + view.title;
      q('.story-title').textContent = view.headline;
      const steps = q('.story-steps');
      steps.replaceChildren();
      view.steps.forEach(([title, detail, target], i) => {
        const a = document.createElement('a');
        a.href = profileLink(target, key);
        const num = document.createElement('span');
        num.textContent = key === 'vision' ? 2024 + i : '0' + (i + 1);
        const h = document.createElement('strong');
        h.textContent = title;
        const p = document.createElement('p');
        p.textContent = detail;
        a.append(num, h, p);
        steps.append(a);
      });
      if (manual && !motion.matches && story.animate)
        story.animate(
          [
            { opacity: 0.5, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 225, easing: 'ease-out' },
        );
    }
    view.order.forEach((id) => {
      const card = document.getElementById(id);
      const [summary, keywords] = view.cards?.[id] || baseCards[id];
      q('.project-info p', card).textContent = summary;
      q('.tags', card).replaceChildren(
        ...keywords.split('|').map((t) => {
          const li = document.createElement('li');
          li.textContent = t;
          return li;
        }),
      );
      q('.project-grid').append(card);
    });
    q('#filtered').textContent = selected
      ? view.title + '方向，优先展示' + q('#' + view.order[0] + ' h3').textContent
      : '已显示全部项目';
    if (manual) {
      const link = roleHref(location.pathname + location.search, key);
      try {
        history.replaceState(null, '', link + '#projects');
      } catch {}
      schedule();
    }
  }
  personalize(active);
  if (home) {
    qa('[data-role-choice]').forEach((btn) =>
      btn.addEventListener('click', () => personalize(btn.dataset.roleChoice, true)),
    );
    q('#role-give').addEventListener('click', async () => {
      const note = q('#role-note');
      if (offline) {
        window.cvBundle.save(active, profiles[active].title);
        note.textContent = '已生成' + profiles[active].title + '方向的离线网页';
      } else {
        const url = roleHref(location.origin + location.pathname, active);
        try {
          await navigator.clipboard.writeText(url);
          note.textContent = '已复制' + profiles[active].title + '方向链接';
        } catch {
          note.textContent = url;
        }
      }
    });
  }

  // 小车页的三个巡线演示场景，依次为输出值、解释文字和显示公式。
  const laneExamples = [
    [
      '0',
      '两侧边线与标定参考对应，偏差为零。',
      '双侧边线 → 标定偏差',
    ],
    ['正值', '两条边线都向右移，标定偏差随之变化。', '视觉偏差变化 → PID 调整转向'],
    [
      '0',
      '这一帧没有可用边线，代码返回默认值。需要回看掩膜才能与居中区分。',
      '左右边线均缺失 → 默认输出 0',
    ],
  ];
  qa('[data-scene]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.scene),
        v = laneExamples[i];
      qa('[data-scene]').forEach((b) => b.setAttribute('aria-pressed', String(btn === b)));
      q('#lane-lines').setAttribute('opacity', i === 2 ? '0' : '1');
      q('#lane-lines').setAttribute('transform', 'translate(' + (i === 1 ? 12 : 0) + ' 0)');
      q('#lane-out').textContent = v[0];
      q('#lane-why').textContent = v[1];
      q('#lane-formula').textContent = v[2];
    }),
  );

  let waiting = false;
  const links = qa(home ? '.nav a' : '.rail a')
    .map((el) => [el, document.getElementById(el.hash.slice(1))])
    .filter((it) => it[1]);

  // 侧边目录与顶部导航跟随滚动高亮。
  function track() {
    waiting = false;
    let i = 0;
    links.forEach(([, s], j) => {
      if (s.getBoundingClientRect().top <= Math.min(innerHeight * 0.38, 175)) i = j;
    });
    const height = root.scrollHeight - innerHeight;
    if (scrollY + 3 >= height && height > 0) i = links.length - 1;
    links.forEach(([el], j) => {
      if (i === j) el.setAttribute('aria-current', 'location');
      else el.removeAttribute('aria-current');
    });
    if (!home) {
      root.style.setProperty('--read', Math.min(1, Math.max(0, scrollY / (height || 1))));
      if (toc && links[i]) toc.firstChild.nodeValue = '目录　' + links[i][0].textContent.slice(2);
    }
  }
  function schedule() {
    if (!waiting) {
      waiting = true;
      requestAnimationFrame(track);
    }
  }
  ['scroll', 'resize', 'load', 'pageshow'].forEach((event) =>
    addEventListener(event, schedule, { passive: true }),
  );
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  track();
  if (home) {
    const chip = q('.chip-button'),
      scene = q('.scene');
    chip.addEventListener('click', () => {
      const packed = chip.getAttribute('aria-pressed') !== 'true';
      chip.setAttribute('aria-pressed', String(packed));
      chip.setAttribute('aria-label', (packed ? '展开' : '合拢') + '芯片示意图');
      q('.art-control span', chip).textContent = packed ? '展开图层' : '合拢图层';
    });
    chip.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || motion.matches) return;
      const r = chip.getBoundingClientRect(),
        dx = (e.clientX - r.left) / r.width - 0.5,
        dy = (e.clientY - r.top) / r.height - 0.5;
      scene.style.transform =
        'perspective(860px) rotateY(' + dx * 11 + 'deg) rotateX(' + -dy * 12 + 'deg)';
    });
    chip.addEventListener('pointerleave', () => (scene.style.transform = ''));

    // 复制邮箱。邮件地址读取自首页 HTML，改邮箱时同步显示文字与 mailto 链接。
    const copy = q('.copy'),
      email = copy.previousElementSibling.textContent;
    let vanish;
    copy.addEventListener('click', async () => {
      let ok = false;
      try {
        await navigator.clipboard.writeText(email);
        ok = true;
      } catch {
        const pick = document.createRange();
        pick.selectNodeContents(copy.previousElementSibling);
        getSelection().removeAllRanges();
        getSelection().addRange(pick);
        try {
          ok = document.execCommand('copy');
        } catch {}
      }
      const okLabel = q('.copied');
      okLabel.textContent = ok ? '已复制' : '已选中，请复制';
      clearTimeout(vanish);
      vanish = setTimeout(() => (okLabel.textContent = ''), 3000);
    });
  }

  // 图片放大查看器。大图取自详情页 a[data-zoom] 的 href，说明文字取自 img.alt。
  const dialog = q('.viewer');
  if (dialog && typeof dialog.showModal === 'function') {
    const pic = q('.frame img'),
      stage = q('.frame');
    let pos = 0,
      slide = [],
      zoom = 1,
      from,
      touchStart = null;
    function resize(k = zoom) {
      if (!pic.naturalWidth) return;
      const ratio = Math.min(
        (stage.clientWidth - 8) / pic.naturalWidth,
        (stage.clientHeight - 8) / pic.naturalHeight,
        1,
      );
      zoom = Math.min(5, Math.max(1, k));
      pic.style.width = Math.floor(pic.naturalWidth * ratio * zoom) + 'px';
      pic.classList.toggle('big', zoom > 1);
      stage.scrollTop = (stage.scrollHeight - stage.clientHeight) / 2;
      stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2;
      q('.fit').textContent = zoom === 1 ? '适应窗口' : '复位 ' + Math.round(zoom * 100) + '%';
    }
    function display(i) {
      pos = (i + slide.length) % slide.length;
      zoom = 1;
      const target = slide[pos];
      pic.alt = q('img', target).alt;
      q('.caption').textContent = pic.alt;
      q('.number').textContent = pos + 1 + ' / ' + slide.length;
      q('.raw').href = target.href;
      q('.prev').hidden = q('.next-img').hidden = slide.length < 2;
      pic.src = target.href;
      if (pic.complete) resize();
    }
    pic.addEventListener('load', () => resize());
    addEventListener('resize', () => {
      if (dialog.open) resize();
    });
    qa('[data-zoom]').forEach((a) =>
      a.addEventListener('click', (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        from = a;
        slide = qa('[data-zoom]', a.closest('.topic') || a.closest('.case-hero') || document);
        dialog.showModal();
        display(slide.indexOf(a));
        q('.quit').focus({ preventScroll: true });
      }),
    );
    dialog.addEventListener('close', () => {
      pic.removeAttribute('src');
      from?.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog || e.target === stage) dialog.close();
    });
    q('.quit').onclick = () => dialog.close();
    q('.prev').onclick = () => display(pos - 1);
    q('.next-img').onclick = () => display(pos + 1);
    q('.less').onclick = () => resize(zoom - 0.5);
    q('.plus').onclick = () => resize(zoom + 0.5);
    q('.fit').onclick = () => resize(1);
    pic.onclick = () => resize(zoom === 1 ? 2 : 1);
    dialog.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        display(pos + (e.key === 'ArrowRight' ? 1 : -1));
      }
      if (e.key === '+') resize(zoom + 0.5);
      if (e.key === '-') resize(zoom - 0.5);
    });
    stage.addEventListener(
      'touchstart',
      (e) => {
        touchStart = e.touches.length === 1 ? e.touches[0] : null;
      },
      { passive: true },
    );
    stage.addEventListener(
      'touchcancel',
      () => {
        touchStart = null;
      },
      { passive: true },
    );
    stage.addEventListener(
      'touchend',
      (e) => {
        const start = touchStart;
        touchStart = null;
        if (!start || !e.changedTouches.length || zoom !== 1 || slide.length < 2) return;
        const shift = e.changedTouches[0].clientX - start.clientX,
          vertical = e.changedTouches[0].clientY - start.clientY;
        if (Math.abs(shift) > 55 && Math.abs(shift) > 1.5 * Math.abs(vertical))
          display(pos + (shift < 0 ? 1 : -1));
      },
      { passive: true },
    );
  }

  // FPGA 网页计算器演示。只控制网站交互，不会修改实际板端 Verilog 工程。
  const lab = q('.lab');
  if (lab) {
    const screen = q('output', lab),
      msg = q('.calc-status', lab),
      expr = q('.expr', lab),
      state = q('.state', lab);
    let a = '',
      b = '',
      op = '',
      answer = null,
      err = false,
      phase = 'InputA',
      timer;
    const glass = q('.digits', lab);
    const segments = {
      '0': 'abcdef',
      '1': 'bc',
      '2': 'abdeg',
      '3': 'abcdg',
      '4': 'bcfg',
      '5': 'acdfg',
      '6': 'acdefg',
      '7': 'abc',
      '8': 'abcdefg',
      '9': 'abcdfg',
      'E': 'adefg',
      '−': 'g',
    };
    function digits(text) {
      const cells = Array.from(text.padStart(8, ' '));
      const paths = [
        'M3 2 L6 0 H21 L24 2 L21 4 H6Z',
        'M24 3 L26 5 V21 L24 23 L22 21 V6Z',
        'M24 25 L26 27 V43 L24 45 L22 42 V27Z',
        'M3 46 L6 44 H21 L24 46 L21 48 H6Z',
        'M2 25 L4 27 V42 L2 45 L0 43 V27Z',
        'M2 3 L4 6 V21 L2 23 L0 21 V5Z',
        'M3 24 L6 22 H20 L23 24 L20 26 H6Z',
      ];
      glass.innerHTML = cells
        .map(
          (cell, i) =>
            '<g transform="translate(' +
            (i * 34 + 2) +
            ' 2)">' +
            paths
              .map(
                (path, k) =>
                  '<path d="' +
                  path +
                  '" opacity="' +
                  ((segments[cell] || '').includes('abcdefg'[k]) ? 1 : 0.064) +
                  '"/>',
              )
              .join('') +
            '</g>',
        )
        .join('');
    }

    const ops = {
      '+': (x, y) => x + y,
      '−': (x, y) => x - y,
      '&': (x, y) => (x & y) >>> 0,
      '|': (x, y) => (x | y) >>> 0,
      '⊕': (x, y) => (x ^ y) >>> 0,
    };
    const sig = (x) => String(x).replace('-', '−');
    function clear() {
      a = b = op = '';
      answer = null;
      err = false;
      phase = 'InputA';
      clearInterval(timer);
    }
    function paint(hint = '') {
      clearInterval(timer);
      const result = answer !== null ? sig(answer) : (op ? b : a) || '0';
      expr.textContent =
        (op === '取反' ? 'NOT ' + a : sig(a) + ' ' + op + ' ' + b) +
        (answer !== null ? ' = ' + sig(answer) : '');
      screen.textContent = err ? 'E' : result;
      digits(err ? 'E' : result.slice(0, 8));
      state.textContent = 'FSM  /  ' + phase;
      msg.textContent = err
        ? '输入超限。按退格恢复原数，或清零。'
        : hint ||
          (answer !== null && (answer < 0 || answer > 99999999)
            ? '输入新数字开始下一次运算。'
            : answer !== null
              ? '可继续运算，或输入数字重新开始。'
              : op
                ? '输入第二个数，再按等号。'
                : '输入最多八位数字，再选择运算符。');
      if (!err && result.length > 8) {
        msg.textContent = '完整结果为 ' + result + '，每次显示八位。';
        if (!motion.matches) {
          let i = 0;
          timer = setInterval(() => {
            i = (i + 1) % (result.length - 6);
            const n = Math.max(0, i - 1);
            digits(result.slice(n, n + 8));
          }, 500);
        }
      }
    }
    function press(k) {
      if (k === 'C') {
        clear();
        paint();
        return;
      }
      if (err) {
        if (k === '⌫') {
          err = false;
          paint('已恢复上次输入。再次退格将删除末位。');
        }
        return;
      }
      if (k === '⌫') {
        if (answer !== null) clear();
        else if (b) b = b.slice(0, -1);
        else if (op) {
          op = '';
          phase = 'InputA';
        } else a = a.slice(0, -1);
      } else if (/^\d$/.test(k)) {
        if (answer !== null) clear();
        if ((op ? b : a).length >= 8) err = true;
        else if (op) b += k;
        else a += k;
      } else if (k === '~') {
        if (!a || op || answer !== null) return;
        answer = ~Number(a) >>> 0;
        op = '取反';
        phase = 'FINISH';
      } else if (k === '=') {
        if (!op || !b || answer !== null) return;
        answer = ops[op](Number(a), Number(b));
        phase = 'FINISH';
      } else if (ops[k]) {
        if (answer !== null) {
          if (answer < 0 || answer > 99999999) {
            paint('负数或超过八位的结果不可继续运算，请输入新数字。');
            return;
          }
          a = String(answer);
          answer = null;
          b = '';
        }
        if (!a || b) return;
        op = k;
        phase = 'InputB';
      } else return;
      paint();
    }
    qa('[data-key]', lab).forEach((el) => (el.onclick = () => press(el.dataset.key)));
    qa('[data-run]', lab).forEach(
      (el) =>
        (el.onclick = () => {
          clear();
          Array.from(el.dataset.run).forEach(press);
        }),
    );
    lab.addEventListener('keydown', (e) => {
      if (
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        (e.key === 'Enter' && e.target.tagName === 'BUTTON')
      )
        return;
      const k =
        { 'Enter': '=', 'Backspace': '⌫', 'Escape': 'C', '-': '−', '^': '⊕' }[e.key] || e.key;
      if (/^[\d+C−=⌫&|⊕~]$/.test(k)) {
        e.preventDefault();
        press(k);
      }
    });
    paint();
  }
})();

/* 首页照片切换。每个 data-deck 由主图 data-slide 和缩略图 data-thumb 配成一组，数量和顺序一致。 */
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-deck]').forEach((deck) => {
    const items = Array.from(deck.querySelectorAll('[data-slide]'));
    const buttons = Array.from(deck.querySelectorAll('[data-thumb]'));
    const label = deck.querySelector('[data-page]'),
      live = deck.querySelector('[data-live]');
    const controls = deck.querySelector('.deck-controls');
    if (items.length < 2 || buttons.length !== items.length) return;
    let at = 0,
      touch = null,
      blockUntil = 0;
    const number = (v) => String(v).padStart(2, '0');
    function show(to, fromKey = false) {
      const focusPhoto = items[at] === document.activeElement;
      const focusThumb = fromKey && buttons.includes(document.activeElement);
      const prev = at;
      at = (to + items.length) % items.length;
      items.forEach((slide, i) => {
        slide.hidden = i !== at;
        buttons[i].setAttribute('aria-pressed', String(i === at));
        buttons[i].tabIndex = i === at ? 0 : -1;
      });
      const slide = items[at],
        img = slide.querySelector('img');
      label.textContent = number(at + 1) + ' / ' + number(items.length);
      deck.dataset.index = String(at);
      if (focusPhoto) slide.focus({ preventScroll: true });
      if (focusThumb) buttons[at].focus({ preventScroll: true });
      if (prev === at) return;
      live.textContent = '第 ' + (at + 1) + ' 张，共 ' + items.length + ' 张。' + img.alt;
      if (!motion.matches && img.animate)
        img.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
    }
    deck.querySelector('[data-prev]').addEventListener('click', () => show(at - 1));
    deck.querySelector('[data-next]').addEventListener('click', () => show(at + 1));
    buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
    deck.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const keys = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: items.length - 1 };
      if (!Object.prototype.hasOwnProperty.call(keys, e.key)) return;
      e.preventDefault();
      show(keys[e.key], true);
    });
    deck.addEventListener(
      'touchstart',
      (e) => {
        touch =
          e.touches.length === 1 && !e.target.closest('.deck-controls, .corner')
            ? e.touches[0]
            : null;
      },
      { passive: true },
    );
    deck.addEventListener(
      'touchcancel',
      () => {
        touch = null;
      },
      { passive: true },
    );
    deck.addEventListener(
      'touchend',
      (e) => {
        const start = touch;
        touch = null;
        if (!start || !e.changedTouches.length || e.touches?.length) return;
        const dx = e.changedTouches[0].clientX - start.clientX;
        const dy = e.changedTouches[0].clientY - start.clientY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
          blockUntil = Date.now() + 300;
          show(at + (dx > 0 ? -1 : 1));
        }
      },
      { passive: true },
    );
    deck.addEventListener(
      'click',
      (e) => {
        if (Date.now() < blockUntil && e.target.closest('[data-slide]')) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
    controls.hidden = false;
  });
})();
