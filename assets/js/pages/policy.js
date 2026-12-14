/**
 * 약관 & 법적 고지 페이지 공통 스크립트
 */
import { initHeaderGnb } from "../common/gnb.js";

const bootPolicyPage = () => {
  initHeaderGnb();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootPolicyPage);
} else {
  bootPolicyPage();
}
