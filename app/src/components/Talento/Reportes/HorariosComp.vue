<script setup>
import { ref, onMounted } from "vue";
import apiLocal from '../../../services/apiLocal'

const baseURL = apiLocal.defaults.baseURL;

const anio = ref(2025);
const mes = ref(3);
const page = ref(1);
const size = ref(10);
const search = ref("");
const sort_by = ref("empleado");
const order = ref("asc");

const reportData = ref([]);
const total = ref(0);
const totalPages = ref(1);

const diasEnMes = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"));

const fetchReport = async () => {
  try {
    // const response = await apiLocal.get(`/endpoints/reportes/consolidado/${empl_id.value}`)
    const response = await apiLocal.get("/api/reporte-planificacion", {
      params: {
        anio: anio.value,
        mes: mes.value,
        page: page.value,
        size: size.value,
        search: search.value,
        sort_by: sort_by.value,
        order: order.value,
      },
    });

    reportData.value = response.data.data;
    total.value = response.data.total;
    totalPages.value = response.data.total_pages;
  } catch (error) {
    alert("Error al cargar el reporte.");
    console.error(error);
  }
};

const changePage = (newPage) => {
  if (newPage >= 1 && newPage <= totalPages.value) {
    page.value = newPage;
    fetchReport();
  }
};

const exportToExcel = () => {
  window.open(`/api/reporte-planificacion/excel?anio=${anio.value}&mes=${mes.value}`);
};

// ----
const exportToExcelTimbres = () => {
  window.open(`/api/reporte-timbres/excel?anio=${anio.value}&mes=${mes.value}`);
};
// ----

// ----
const exportToExcelPermisos = () => {
  window.open(`/api/reporte-permisos/excel?anio=${anio.value}&mes=${mes.value}`);
};
// ----

// ----
const exportToExcelPermisos2 = () => {
  window.open(`/api/reporte-permisos-consolidado/excel?anio=${anio.value}&mes=${mes.value}`);
};
// ----

// ----
const exportToExcelVacaciones = () => {
  window.open(`/api/reporte-vacaciones/excel?anio=${anio.value}&mes=${mes.value}`);
};
// ----

// ----
const exportToExcelEmpleados = () => {
  const url = `${baseURL}/endpoints/empleado`;
  window.open(url);
};
// ----

// ----
const exportToExcelPermisos3 = () => {
  // window.open(`/api/reporte-permisos3/excel?anio=${anio.value}&mes=${mes.value}`);
  window.open(`/api/reporte-total-permisos-6meses/excel?anio=${anio.value}&mes=${mes.value}`);

  
};
// ----

// - a4 ---
const exportToExcelConsolidado = () => {
  window.open(`/api/reporte-consolidado/excel?anio=${anio.value}&mes=${mes.value}`);
};
// ----

// - a5 ---
const exportToExcelConsolidado2 = () => {
  window.open(`/api/reporte-consolidado2/excel?anio=${anio.value}&mes=${mes.value}`);
};
// ----

// - a6 ---
const exportToExcelConsolidado3 = () => {
  window.open(`/api/reporte-consolidado3/excel?anio=${anio.value}&mes=${mes.value}`);
};
// ----

// - a7 ---
const exportToExcelConsolidado4 = () => {
  window.open(`/api/reporte-consolidado4/excel?anio=${anio.value}&mes=${mes.value}`);
};
// ----

// - a8 ---
const exportToExcelConsolidadoHora = () => {
  window.open(`/api/reporte-consolidado-hora/excel?anio=${anio.value}&mes=${mes.value}`);
};
// ----

// ----
const exportToExcelPago = () => {
  window.open(`/api/reporte-empleados-con-timbres/excel?anio=${anio.value}&mes=${mes.value}`);
};
// ----

const handleSort = (column) => {
  if (sort_by.value === column) {
    order.value = order.value === "asc" ? "desc" : "asc";
  } else {
    sort_by.value = column;
    order.value = "asc";
  }
  fetchReport();
};

// Cargar datos al montar el componente
onMounted(() => {
  fetchReport();
});
</script>

<template>
  <div class="max-w-6xl mx-auto p-4">
    <!-- <h2 class="text-2xl font-bold mb-4">Reporte de Planificación Mensual</h2> -->

    <!-- Filtros -->
    <div class="flex flex-wrap gap-2 mb-4 items-center justify-between">
      <div class="flex gap-2">
        <input v-model.number="anio" type="number" placeholder="Año" class="border p-2 rounded" />
        <input v-model.number="mes" type="number" min="1" max="12" placeholder="Mes" class="border p-2 rounded" />
        <input v-model="search" type="text" placeholder="Buscar empleado..." class="border p-2 rounded w-full sm:w-64" />
        <button @click="fetchReport" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition">
          Filtrar
        </button>
        
      </div>

      
    </div>
    <div class="flex justify-start gap-2 mb-2">

      <button @click="exportToExcelEmpleados" class="cursor-pointer border border-green-400 bg-green-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition">
        a1-empleados
      </button>

      <button @click="exportToExcel" class="cursor-pointer border border-green-400 bg-green-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition">
        a2-planificado
      </button>

      <button @click="exportToExcelPermisos3" class="cursor-pointer border border-green-400 bg-green-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition">
        a3-permiso
      </button>

      <button @click="exportToExcelConsolidado" class="cursor-pointer border border-green-400 bg-green-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition">
        a4-consolidado
      </button>

      <button @click="exportToExcelConsolidado2" class="cursor-pointer border border-green-400 bg-green-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition">
        a5-consolidado
      </button>

      <button @click="exportToExcelConsolidado3" class="cursor-pointer border border-green-400 bg-green-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition">
        a6-consolidado
      </button>

      <button @click="exportToExcelConsolidado4" class="cursor-pointer border border-green-400 bg-green-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition">
        a7-consolidado
      </button>

      <button @click="exportToExcelConsolidadoHora" class="cursor-pointer border border-green-400 bg-green-200 text-black px-4 py-2 rounded hover:bg-orange-600 hover:border-orange-600 hover:text-white transition">
        a8-hora
      </button>


    </div>
    <div class="flex justify-start gap-2 mb-2">
      <button @click="exportToExcelTimbres" class="cursor-pointer bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600 transition">
        Timbres
      </button>

      <button @click="exportToExcelPermisos" class="cursor-pointer bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 transition">
        Permiso1
      </button>

      <button @click="exportToExcelPermisos2" class="cursor-pointer bg-indigo-500 text-white px-4 py-2 rounded hover:bg-indigo-600 transition">
        Permiso2
      </button>

      
      

      <button @click="exportToExcelVacaciones" class="cursor-pointer bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition">
        Vacacaciones
      </button>

      

      

      <button @click="exportToExcelPago" class="cursor-pointer bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 transition">
        Pago
      </button>

    </div>

    <!-- Tabla -->
    <div class="overflow-x-auto shadow rounded-lg border">
      <table class="min-w-full bg-white">
        <thead class="bg-gray-100">
          <tr>
            <th @click="handleSort('documento_nro')" class="cursor-pointer px-4 py-2 border">Documento</th>
            <th @click="handleSort('empleado')" class="cursor-pointer px-4 py-2 border">Empleado</th>
            <th v-for="dia in diasEnMes" :key="dia" @click="handleSort(dia)" class="cursor-pointer px-4 py-2 border">
              {{ dia }}
            </th>
            <th class="px-4 py-2 border">Total Horas</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, index) in reportData" :key="index" class="hover:bg-gray-50">
            <td class="px-4 py-2 border">{{ row.documento_nro }}</td>
            <td class="px-4 py-2 border">{{ row.empleado }}</td>
            <td v-for="dia in diasEnMes" :key="dia" class="px-4 py-2 border text-center">
              {{ row[dia] || "-" }}
            </td>
            <td class="px-4 py-2 border font-semibold">{{ row.total_horas }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Paginación -->
    <div class="mt-4 flex justify-between items-center">
      <div>
        Mostrando página {{ page }} de {{ totalPages }}
      </div>
      <div class="flex space-x-2">
        <button
          @click="changePage(page - 1)"
          :disabled="page === 1"
          class="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
        >
          Anterior
        </button>
        <button
          @click="changePage(page + 1)"
          :disabled="page === totalPages"
          class="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
        >
          Siguiente
        </button>
      </div>
    </div>
  </div>
</template>