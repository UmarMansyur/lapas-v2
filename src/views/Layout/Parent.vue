<template>
    <div class="main-wrapper">
        <Notification></Notification>
        <Header></Header>
        <SideBar v-if="['Administrator', 'Administrator Gudang', 'Administrator Keuangan', 'Supervisor'].includes(session.active_role?.name || '')"></SideBar>
        <SideBarKasir v-else-if="session.active_role?.name === 'Kasir'"></SideBarKasir>
        <SidebarKasirKantin v-else-if="session.active_role?.name === 'Kasir Kantin'"></SidebarKasirKantin>
        <div class="page-wrapper pagehead d-flex flex-column justify-content-between">
            <div class="content flex-grow-1">
                <slot></slot>
            </div>
            <div
                class="footer d-sm-flex align-items-center justify-content-between border-top bg-white p-3 align-content-end">
                <p class="mb-0">2025 &copy; POS Lapas II A Pamekasan</p>
                <p>Designed &amp; Developed by <a href="javascript:void(0);" class="text-primary">Ustad Dev</a></p>
            </div>
        </div>
    </div>
</template>
<script setup lang="ts">
import SideBar from './SideBar.vue';
import Header from './Header.vue';
import { nextTick, onMounted, onUnmounted } from 'vue';
import Notification from '../../components/Notification.vue';
import { sessionStore } from '../../stores/session';
import SideBarKasir from './SideBarKasir.vue';
import SidebarKasirKantin from './SidebarKasirKantin.vue';
declare const feather: any;
declare const $: any;

const session = sessionStore();

function initSidebarMenu() {
    $('.sidebar-menu a').on('click', function (this: HTMLElement, e: Event) {
        const target = $(this);
        if (target.parent().hasClass('submenu')) {
            e.preventDefault();
        }
        if (!target.hasClass('subdrop')) {
            $('ul', target.parents('ul:first')).slideUp(250);
            $('a', target.parents('ul:first')).removeClass('subdrop');
            target.next('ul').slideDown(350);
            target.addClass('subdrop');
        } else {
            target.removeClass('subdrop');
            target.next('ul').slideUp(350);
        }
    });

    $('.sidebar-menu ul li.submenu a.active')
        .parents('li:last')
        .children('a:first')
        .addClass('active')
        .trigger('click');
}

function scrollToActiveElement() {

    const activeButton = document.querySelector('.router-link-active, .router-link-exact-active');

    if (activeButton) {
        const slimScrollContainer = $('.slimscroll').parent('.slimScrollDiv').find('.slimScrollBar').parent();

        if (slimScrollContainer.length) {
            const containerOffset = $('.slimscroll').offset().top;
            const activeOffset = $(activeButton).offset().top;
            const relativeScroll = activeOffset - containerOffset;
            const height = $(window).height() - 60;
            $('.slimscroll').slimScroll({ scrollTo: relativeScroll - height / 2 });
        } else {
            activeButton.scrollIntoView({ behavior: 'auto', block: 'nearest' });
        }
    }
}

onMounted(() => {
    feather.replace();

    nextTick(() => {
        const wHeight = $(window).height() - 60;

        $('.slimscroll').slimscroll({
            height: wHeight,
            width: '100%',
            position: 'right',
            size: '7px',
            color: '#ccc',
            wheelStep: 10,
            touchScrollStep: 100,
            alwaysVisible: false
        });

        $('.sidebar .slimScrollDiv').height(wHeight);

        $('.submenus').on('click', function () {
            $('body').addClass('sidebarrightmenu');
        });
        $(window).resize(function () {
            const rHeight = $(window).height() - 60;
            $('.slimscroll').height(rHeight);
            $('.sidebar .slimScrollDiv').height(rHeight);
        });

        initSidebarMenu();
        scrollToActiveElement();
    });
});

onUnmounted(() => {
    $('.sidebar-menu a').off('click');
    $('.submenus').off('click');
    $(window).off('resize');
});
</script>
