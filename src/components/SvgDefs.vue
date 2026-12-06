<!-- Filtro SVG usado pelo CSS (filter: url(#...)). Fica num SVG invisível, mas não em display:none,
     senão alguns navegadores ignoram o filtro. -->
<template>
  <svg class="svg-defs" width="0" height="0" aria-hidden="true" focusable="false">
    <defs>
      <!-- Borda irregular, de pergaminho rasgado, da janela de conteúdo no desktop (menu_itens.jpg). -->
      <filter id="ds-rough-edge" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="3" seed="11" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="12" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </defs>
  </svg>
</template>

<style scoped>
.svg-defs {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
}
</style>
