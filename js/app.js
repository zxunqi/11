// 全局变量
let jobs = [];
let currentJobId = 0;
const STORAGE_KEY = 'it_job_records';

// 初始化函数
document.addEventListener('DOMContentLoaded', function() {
    loadJobs();
    renderJobsList();
});

// 显示标签页
function showTab(tabId) {
    // 隐藏所有标签页内容
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => {
        content.style.display = 'none';
    });
    
    // 移除所有标签按钮的活动状态
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 显示选中的标签页内容
    document.getElementById(tabId).style.display = 'block';
    
    // 设置选中标签按钮的活动状态
    document.querySelector(`.tab-btn[onclick="showTab('${tabId}')"]`).classList.add('active');
}

// 从本地存储加载岗位数据
function loadJobs() {
    const storedJobs = localStorage.getItem(STORAGE_KEY);
    if (storedJobs) {
        jobs = JSON.parse(storedJobs);
        // 计算当前最大ID，确保新数据ID唯一
        if (jobs.length > 0) {
            currentJobId = Math.max(...jobs.map(job => job.id)) + 1;
        }
    } else {
        // 初始化一些示例数据
        jobs = [
            {
                id: 1,
                companyName: '腾讯科技',
                jobTitle: '前端开发工程师',
                salary: 25000,
                location: '深圳',
                requirements: '1. 熟练掌握HTML/CSS/JavaScript\n2. 熟悉React或Vue框架\n3. 有良好的前端工程化实践',
                description: '负责公司核心产品的前端开发工作',
                contactInfo: 'hr@tencent.com',
                createdAt: new Date('2024-10-20').toISOString()
            },
            {
                id: 2,
                companyName: '阿里巴巴',
                jobTitle: 'Java开发工程师',
                salary: 30000,
                location: '杭州',
                requirements: '1. 5年以上Java开发经验\n2. 熟悉Spring Boot, Spring Cloud\n3. 了解分布式系统设计',
                description: '负责电商平台后端系统开发',
                contactInfo: 'recruit@alibaba.com',
                createdAt: new Date('2024-10-22').toISOString()
            },
            {
                id: 3,
                companyName: '字节跳动',
                jobTitle: '数据分析师',
                salary: 20000,
                location: '北京',
                requirements: '1. 熟悉SQL, Python\n2. 有数据分析经验\n3. 了解机器学习基础',
                description: '负责产品数据分析和用户行为研究',
                contactInfo: 'jobs@bytedance.com',
                createdAt: new Date('2024-10-25').toISOString()
            }
        ];
        currentJobId = 4;
        saveJobs();
    }
}

// 保存岗位数据到本地存储
function saveJobs() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
}

// 渲染岗位列表
function renderJobsList(filteredJobs = null) {
    const jobBody = document.getElementById('jobs-body');
    const emptyMessage = document.getElementById('empty-message');
    
    jobBody.innerHTML = '';
    
    const displayJobs = filteredJobs || jobs;
    
    if (displayJobs.length === 0) {
        emptyMessage.style.display = 'block';
        return;
    }
    
    emptyMessage.style.display = 'none';
    
    displayJobs.forEach((job, index) => {
        const row = document.createElement('tr');
        
        // 格式化薪资显示
        const salaryText = `${job.salary.toLocaleString()} 元/月`;
        
        // 格式化日期显示
        const date = new Date(job.createdAt);
        const dateText = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${job.companyName}</td>
            <td>${job.jobTitle}</td>
            <td>${salaryText}</td>
            <td>${job.location || '-'}</td>
            <td>${dateText}</td>
            <td>
                <button class="action-btn view-btn" onclick="viewJob(${job.id})">查看</button>
                <button class="action-btn edit-btn" onclick="editJob(${job.id})">编辑</button>
                <button class="action-btn delete-btn" onclick="deleteJob(${job.id})">删除</button>
            </td>
        `;
        
        jobBody.appendChild(row);
    });
}

// 筛选岗位
function filterJobs() {
    const searchText = document.getElementById('search-input').value.toLowerCase();
    const salaryFilter = document.getElementById('salary-filter').value;
    
    const filteredJobs = jobs.filter(job => {
        // 搜索筛选
        const matchesSearch = job.companyName.toLowerCase().includes(searchText) || 
                              job.jobTitle.toLowerCase().includes(searchText);
        
        // 薪资筛选
        let matchesSalary = true;
        if (salaryFilter) {
            const salaryValue = parseInt(salaryFilter);
            if (salaryValue === 10000) {
                matchesSalary = job.salary < 10000;
            } else if (salaryValue === 15000) {
                matchesSalary = job.salary >= 10000 && job.salary < 15000;
            } else if (salaryValue === 20000) {
                matchesSalary = job.salary >= 15000 && job.salary < 20000;
            } else if (salaryValue === 30000) {
                matchesSalary = job.salary >= 20000 && job.salary < 30000;
            } else if (salaryValue === 50000) {
                matchesSalary = job.salary >= 30000;
            }
        }
        
        return matchesSearch && matchesSalary;
    });
    
    renderJobsList(filteredJobs);
}

// 清空筛选条件
function clearFilters() {
    document.getElementById('search-input').value = '';
    document.getElementById('salary-filter').value = '';
    renderJobsList();
}

// 保存新岗位
function saveJob() {
    // 获取表单数据
    const companyName = document.getElementById('company-name').value.trim();
    const jobTitle = document.getElementById('job-title').value.trim();
    const salary = parseInt(document.getElementById('salary').value);
    const location = document.getElementById('location').value.trim();
    const requirements = document.getElementById('requirements').value.trim();
    const description = document.getElementById('description').value.trim();
    const contactInfo = document.getElementById('contact-info').value.trim();
    
    // 验证必填字段
    if (!companyName || !jobTitle || isNaN(salary)) {
        alert('请填写所有必填字段（企业名称、岗位名称、薪资）');
        return;
    }
    
    // 创建新岗位对象
    const newJob = {
        id: currentJobId++,
        companyName,
        jobTitle,
        salary,
        location,
        requirements,
        description,
        contactInfo,
        createdAt: new Date().toISOString()
    };
    
    // 添加到数组并保存
    jobs.push(newJob);
    saveJobs();
    
    // 重置表单
    resetForm();
    
    // 显示成功提示
    alert('岗位添加成功！');
    
    // 切换到列表页
    showTab('list');
    renderJobsList();
}

// 重置表单
function resetForm() {
    document.getElementById('job-form').reset();
}

// 查看岗位详情
function viewJob(jobId) {
    const job = jobs.find(j => j.id === jobId);
    if (!job) return;
    
    const jobDetails = document.getElementById('job-details');
    
    // 格式化日期
    const date = new Date(job.createdAt);
    const dateText = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    
    // 格式化薪资
    const salaryText = `${job.salary.toLocaleString()} 元/月`;
    
    // 格式化要求（将换行符转换为<br>）
    const formattedRequirements = job.requirements.replace(/\n/g, '<br>');
    
    jobDetails.innerHTML = `
        <p><strong>企业名称：</strong>${job.companyName}</p>
        <p><strong>岗位名称：</strong>${job.jobTitle}</p>
        <p><strong>薪资水平：</strong>${salaryText}</p>
        <p><strong>工作地点：</strong>${job.location || '-'}</p>
        <p><strong>具体要求：</strong>${formattedRequirements || '-'}</p>
        <p><strong>岗位描述：</strong>${job.description || '-'}</p>
        <p><strong>联系方式：</strong>${job.contactInfo || '-'}</p>
        <p><strong>添加时间：</strong>${dateText}</p>
    `;
    
    // 显示详情弹窗
    document.getElementById('detail-modal').style.display = 'flex';
}

// 关闭详情弹窗
function closeDetailModal() {
    document.getElementById('detail-modal').style.display = 'none';
}

// 编辑岗位
function editJob(jobId) {
    const job = jobs.find(j => j.id === jobId);
    if (!job) return;
    
    // 填充编辑表单
    document.getElementById('edit-id').value = job.id;
    document.getElementById('edit-company-name').value = job.companyName;
    document.getElementById('edit-job-title').value = job.jobTitle;
    document.getElementById('edit-salary').value = job.salary;
    document.getElementById('edit-location').value = job.location;
    document.getElementById('edit-requirements').value = job.requirements;
    document.getElementById('edit-description').value = job.description;
    document.getElementById('edit-contact-info').value = job.contactInfo;
    
    // 显示编辑弹窗
    document.getElementById('edit-modal').style.display = 'flex';
}

// 关闭编辑弹窗
function closeEditModal() {
    document.getElementById('edit-modal').style.display = 'none';
}

// 更新岗位
function updateJob() {
    const jobId = parseInt(document.getElementById('edit-id').value);
    const jobIndex = jobs.findIndex(j => j.id === jobId);
    
    if (jobIndex === -1) {
        alert('未找到该岗位');
        return;
    }
    
    // 获取表单数据
    const companyName = document.getElementById('edit-company-name').value.trim();
    const jobTitle = document.getElementById('edit-job-title').value.trim();
    const salary = parseInt(document.getElementById('edit-salary').value);
    const location = document.getElementById('edit-location').value.trim();
    const requirements = document.getElementById('edit-requirements').value.trim();
    const description = document.getElementById('edit-description').value.trim();
    const contactInfo = document.getElementById('edit-contact-info').value.trim();
    
    // 验证必填字段
    if (!companyName || !jobTitle || isNaN(salary)) {
        alert('请填写所有必填字段（企业名称、岗位名称、薪资）');
        return;
    }
    
    // 更新岗位信息
    jobs[jobIndex] = {
        ...jobs[jobIndex],
        companyName,
        jobTitle,
        salary,
        location,
        requirements,
        description,
        contactInfo
    };
    
    // 保存数据
    saveJobs();
    
    // 关闭弹窗
    closeEditModal();
    
    // 刷新列表
    renderJobsList();
    
    // 显示成功提示
    alert('岗位更新成功！');
}

// 删除岗位
function deleteJob(jobId) {
    if (confirm('确定要删除这个岗位吗？')) {
        const jobIndex = jobs.findIndex(j => j.id === jobId);
        if (jobIndex !== -1) {
            jobs.splice(jobIndex, 1);
            saveJobs();
            renderJobsList();
            alert('岗位删除成功！');
        }
    }
}

// 点击空白区域关闭弹窗
window.addEventListener('click', function(event) {
    const detailModal = document.getElementById('detail-modal');
    const editModal = document.getElementById('edit-modal');
    
    if (event.target === detailModal) {
        closeDetailModal();
    }
    if (event.target === editModal) {
        closeEditModal();
    }
});

// 按ESC键关闭弹窗
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        closeDetailModal();
        closeEditModal();
    }
});